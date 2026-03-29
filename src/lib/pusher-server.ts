const usePusher = !!(
  process.env.PUSHER_APP_ID &&
  process.env.PUSHER_KEY &&
  process.env.PUSHER_SECRET &&
  process.env.PUSHER_CLUSTER
);

// Stub that silently no-ops when credentials are absent
const stub = {
  trigger: async (..._args: unknown[]) => {},
  authorizeChannel: (_socketId: string, _channel: string, _data?: unknown) => ({ auth: '' }),
};

async function getRealPusher() {
  const Pusher = (await import('pusher')).default;
  return new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.PUSHER_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.PUSHER_CLUSTER!,
    useTLS: true,
  });
}

export async function triggerEvent(channel: string, event: string, data: unknown) {
  if (!usePusher) return;
  const p = await getRealPusher();
  await p.trigger(channel, event, data);
}

export async function authorizeChannel(socketId: string, channel: string, userData: unknown) {
  if (!usePusher) return stub.authorizeChannel(socketId, channel);
  const p = await getRealPusher();
  return p.authorizeChannel(socketId, channel, userData as Parameters<typeof p.authorizeChannel>[2]);
}

export default usePusher ? { trigger: triggerEvent, authorizeChannel } : stub;
