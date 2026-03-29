// In-memory fallback when Upstash credentials are not configured.
// Use global so the store survives Next.js hot-module reloads in dev.
declare global {
  // eslint-disable-next-line no-var
  var __hokm_store: Map<string, { value: string; expiresAt: number }> | undefined;
}
const memStore: Map<string, { value: string; expiresAt: number }> =
  global.__hokm_store ?? (global.__hokm_store = new Map());

function memGet(key: string): string | null {
  const entry = memStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { memStore.delete(key); return null; }
  return entry.value;
}

function memSet(key: string, value: string, exSeconds: number) {
  memStore.set(key, { value, expiresAt: Date.now() + exSeconds * 1000 });
}

function memDel(key: string) { memStore.delete(key); }

const useRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

// Lazy-load Redis only when credentials are present
async function redisGet(key: string): Promise<string | null> {
  const { Redis } = await import('@upstash/redis');
  const r = new Redis({ url: process.env.UPSTASH_REDIS_REST_URL!, token: process.env.UPSTASH_REDIS_REST_TOKEN! });
  const data = await r.get<string>(key);
  return typeof data === 'string' ? data : data ? JSON.stringify(data) : null;
}

async function redisSet(key: string, value: string, ex: number) {
  const { Redis } = await import('@upstash/redis');
  const r = new Redis({ url: process.env.UPSTASH_REDIS_REST_URL!, token: process.env.UPSTASH_REDIS_REST_TOKEN! });
  await r.set(key, value, { ex });
}

async function redisDel(key: string) {
  const { Redis } = await import('@upstash/redis');
  const r = new Redis({ url: process.env.UPSTASH_REDIS_REST_URL!, token: process.env.UPSTASH_REDIS_REST_TOKEN! });
  await r.del(key);
}

async function redisSetNx(key: string, value: string, pxMs: number): Promise<boolean> {
  const { Redis } = await import('@upstash/redis');
  const r = new Redis({ url: process.env.UPSTASH_REDIS_REST_URL!, token: process.env.UPSTASH_REDIS_REST_TOKEN! });
  const result = await r.set(key, value, { nx: true, px: pxMs });
  return result === 'OK';
}

const ROOM_TTL = 7200;

export function roomKey(roomId: string) { return `hokm:room:${roomId}`; }
export function playerRoomKey(playerId: string) { return `hokm:player:${playerId}:room`; }
export function lockKey(roomId: string) { return `hokm:room:${roomId}:lock`; }

export async function getGameState(roomId: string) {
  const raw = useRedis ? await redisGet(roomKey(roomId)) : memGet(roomKey(roomId));
  if (!raw) return null;
  return JSON.parse(raw);
}

export async function setGameState(roomId: string, state: unknown) {
  const json = JSON.stringify(state);
  if (useRedis) await redisSet(roomKey(roomId), json, ROOM_TTL);
  else memSet(roomKey(roomId), json, ROOM_TTL);
}

export async function setPlayerRoom(playerId: string, roomId: string) {
  if (useRedis) await redisSet(playerRoomKey(playerId), roomId, ROOM_TTL);
  else memSet(playerRoomKey(playerId), roomId, ROOM_TTL);
}

export async function acquireLock(roomId: string): Promise<boolean> {
  if (useRedis) return redisSetNx(lockKey(roomId), '1', 5000);
  // In-memory: always succeed (single-process, no real concurrency)
  return true;
}

export async function releaseLock(roomId: string) {
  if (useRedis) await redisDel(lockKey(roomId));
  else memDel(lockKey(roomId));
}
