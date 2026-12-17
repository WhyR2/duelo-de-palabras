import { getStore } from "@netlify/blobs";

const REWARDS = ["points", "life", "time", "hint"];

function store() {
  return getStore("duelo-de-palabras");
}
async function getJSON(key) {
  try {
    return await store().get(key, { type: "json", consistency: "strong" });
  } catch {
    return await store().get(key, { type: "json" });
  }
}
async function setJSON(key, value) {
  await store().setJSON(key, value);
}
async function del(key) {
  await store().delete(key);
}
function parseCookies(header) {
  const out = {};
  String(header || "").split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}
function getUid(event) {
  const cookies = parseCookies(event.headers.cookie || event.headers.Cookie);
  const existing = cookies.duelo_uid;
  if (existing && /^[A-Za-z0-9-]{16,80}$/.test(existing)) return existing;
  return crypto.randomUUID();
}
function respond(status, data, uid) {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "set-cookie": "duelo_uid=" + uid + "; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly",
    "cache-control": "no-store",
  };
  if (status === 204) return { statusCode: 204, headers, body: "" };
  return { statusCode: status, headers, body: JSON.stringify(data) };
}
function fail(status, code, message, uid) {
  return respond(status, { error: { code, message } }, uid);
}
function cleanName(name) {
  const n = String(name || "").trim().slice(0, 20);
  return n || "Jugador";
}
function cleanCode(code) {
  return String(code || "").trim().toUpperCase();
}
function genCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ";
  let c = "";
  for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}
function newPlayer(name) {
  return {
    name: cleanName(name),
    score: 0,
    solved: 0,
    round: 0,
    lives: 0,
    revealed: 0,
    finished: false,
    joinedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
function publicPlayer(p) {
  if (!p) return null;
  return {
    name: p.name,
    score: p.score || 0,
    solved: p.solved || 0,
    round: p.round || 0,
    lives: p.lives || 0,
    revealed: p.revealed || 0,
    finished: !!p.finished,
  };
}
function roomState(room, uid) {
  const entries = Object.entries(room.players || {}).sort((a, b) =>
    String(a[1].joinedAt || "").localeCompare(String(b[1].joinedAt || ""))
  );
  const me = room.players ? room.players[uid] : null;
  const opponentEntry = entries.find(([id]) => id !== uid);
  return {
    code: room.code,
    me: publicPlayer(me),
    opponent: opponentEntry ? publicPlayer(opponentEntry[1]) : null,
  };
}
async function recentMatch(uid) {
  const match = await getJSON("match:" + uid);
  if (!match) return null;
  if (Date.now() - new Date(match.createdAt).getTime() > 600000) return null;
  return { status: "matched", code: match.code, rivalName: match.rivalName };
}
async function tryMatch(uid, name) {
  const now = Date.now();
  const queue = (await getJSON("queue")) || [];
  const fresh = queue.filter((q) => now - new Date(q.createdAt).getTime() < 60000);
  const other = fresh.find((q) => q.uid !== uid);
  if (!other) {
    await setJSON("queue", fresh);
    return null;
  }
  let code = genCode();
  for (let i = 0; i < 12; i++) {
    const exists = await getJSON("room:" + code);
    if (!exists) break;
    code = genCode();
  }
  const createdAt = new Date().toISOString();
  const room = {
    code,
    createdAt,
    updatedAt: createdAt,
    players: {
      [other.uid]: newPlayer(other.name),
      [uid]: newPlayer(name),
    },
  };
  await setJSON("room:" + code, room);
  await setJSON("match:" + other.uid, { code, rivalName: cleanName(name), createdAt });
  await setJSON("match:" + uid, { code, rivalName: cleanName(other.name), createdAt });
  await setJSON("queue", fresh.filter((q) => q.uid !== uid && q.uid !== other.uid));
  return { status: "matched", code, rivalName: cleanName(other.name) };
}

export const handler = async (event) => {
  const uid = getUid(event);
  try {
    const action = String(event.path || "").split("/").filter(Boolean).pop();
    let input = {};
    if (event.body) {
      try { input = JSON.parse(event.body); } catch { input = {}; }
    }

    if (action === "getRewardStatus") {
      const row = await getJSON("reward:" + uid);
      if (!row) return respond(200, { available: true, lastClaimAt: null, nextAvailableAt: null }, uid);
      const next = new Date(new Date(row.lastClaimAt).getTime() + 3600000).toISOString();
      return respond(200, {
        available: new Date() >= new Date(next),
        lastClaimAt: row.lastClaimAt,
        nextAvailableAt: next,
      }, uid);
    }

    if (action === "claimReward") {
      const now = new Date();
      const existing = await getJSON("reward:" + uid);
      if (existing) {
        const next = new Date(new Date(existing.lastClaimAt).getTime() + 3600000);
        if (now < next) {
          const minutes = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60000));
          return fail(409, "conflict", "La recompensa estará lista en " + minutes + " minutos.", uid);
        }
      }
      const reward = REWARDS[Math.floor(Math.random() * REWARDS.length)];
      const claimedAt = now.toISOString();
      const nextAvailableAt = new Date(now.getTime() + 3600000).toISOString();
      await setJSON("reward:" + uid, { lastClaimAt: claimedAt });
      return respond(200, { reward, claimedAt, nextAvailableAt }, uid);
    }

    if (action === "joinRandomQueue") {
      const name = cleanName(input.name);
      const existing = await recentMatch(uid);
      if (existing) return respond(200, existing, uid);
      const matched = await tryMatch(uid, name);
      if (matched) return respond(200, matched, uid);
      const queue = ((await getJSON("queue")) || []).filter(
        (q) => q.uid !== uid && Date.now() - new Date(q.createdAt).getTime() < 60000
      );
      queue.push({ uid, name, createdAt: new Date().toISOString() });
      await setJSON("queue", queue);
      return respond(200, { status: "waiting", code: null, rivalName: null }, uid);
    }

    if (action === "pollRandomMatch") {
      const existing = await recentMatch(uid);
      if (existing) return respond(200, existing, uid);
      const queue = (await getJSON("queue")) || [];
      const me = queue.find((q) => q.uid === uid);
      if (!me) return respond(200, { status: "waiting", code: null, rivalName: null }, uid);
      const matched = await tryMatch(uid, me.name);
      if (matched) return respond(200, matched, uid);
      return respond(200, { status: "waiting", code: null, rivalName: null }, uid);
    }

    if (action === "leaveRandomQueue") {
      const queue = ((await getJSON("queue")) || []).filter((q) => q.uid !== uid);
      await setJSON("queue", queue);
      return respond(204, null, uid);
    }

    if (action === "createRoom") {
      const name = cleanName(input.name);
      for (let attempt = 0; attempt < 12; attempt++) {
        const code = genCode();
        const exists = await getJSON("room:" + code);
        if (exists) continue;
        const now = new Date().toISOString();
        const room = {
          code,
          createdAt: now,
          updatedAt: now,
          players: { [uid]: newPlayer(name) },
        };
        await setJSON("room:" + code, room);
        return respond(200, roomState(room, uid), uid);
      }
      return fail(409, "conflict", "No pudimos crear la sala ahora. Inténtalo de nuevo.", uid);
    }

    if (action === "joinRoom") {
      const code = cleanCode(input.code);
      const name = cleanName(input.name);
      if (!/^[A-Z]{4}$/.test(code)) return fail(400, "invalid", "Revisa el código de 4 letras.", uid);
      const room = await getJSON("room:" + code);
      if (!room) return fail(404, "not_found", "Esa sala no existe. Revisa el código de 4 letras.", uid);
      room.players = room.players || {};
      if (room.players[uid]) {
        room.players[uid].name = name;
        room.players[uid].updatedAt = new Date().toISOString();
      } else {
        if (Object.keys(room.players).length >= 2) {
          return fail(409, "conflict", "Esa sala ya tiene 2 jugadores.", uid);
        }
        room.players[uid] = newPlayer(name);
      }
      room.updatedAt = new Date().toISOString();
      await setJSON("room:" + code, room);
      return respond(200, roomState(room, uid), uid);
    }

    if (action === "updateRoomProgress") {
      const code = cleanCode(input.code);
      const room = await getJSON("room:" + code);
      if (!room) return fail(404, "not_found", "Esa sala no existe. Revisa el código de 4 letras.", uid);
      room.players = room.players || {};
      if (!room.players[uid]) {
        return fail(404, "not_found", "No estás en esa sala. Vuelve a entrar con el código.", uid);
      }
      const p = room.players[uid];
      p.score = Math.max(0, Math.min(100000, Number(input.score) || 0));
      p.solved = Math.max(0, Math.min(5, Number(input.solved) || 0));
      p.round = Math.max(0, Math.min(5, Number(input.round) || 0));
      p.lives = Math.max(0, Math.min(9, Number(input.lives) || 0));
      p.revealed = Math.max(0, Math.min(30, Number(input.revealed) || 0));
      p.finished = !!input.finished;
      p.updatedAt = new Date().toISOString();
      room.updatedAt = p.updatedAt;
      await setJSON("room:" + code, room);
      return respond(200, roomState(room, uid), uid);
    }

    if (action === "pollRoom") {
      const code = cleanCode(input.code);
      const room = await getJSON("room:" + code);
      if (!room) return fail(404, "not_found", "Esa sala no existe. Revisa el código de 4 letras.", uid);
      return respond(200, roomState(room, uid), uid);
    }

    if (action === "leaveRoom") {
      const code = cleanCode(input.code);
      const room = await getJSON("room:" + code);
      if (room && room.players && room.players[uid]) {
        delete room.players[uid];
        room.updatedAt = new Date().toISOString();
        await setJSON("room:" + code, room);
      }
      return respond(204, null, uid);
    }

    return fail(404, "not_found", "Ruta no encontrada.", uid);
  } catch (err) {
    return fail(500, "internal", "Algo falló en el servidor. Inténtalo de nuevo.", uid);
  }
};
