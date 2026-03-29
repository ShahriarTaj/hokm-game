import PusherJS from 'pusher-js';

let pusherClient: PusherJS | null = null;

export const isPusherConfigured = !!(
  process.env.NEXT_PUBLIC_PUSHER_KEY && process.env.NEXT_PUBLIC_PUSHER_CLUSTER
);

export function getPusherClient(): PusherJS | null {
  if (!isPusherConfigured) return null;
  if (!pusherClient) {
    pusherClient = new PusherJS(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      authEndpoint: '/api/pusher/auth',
    });
  }
  return pusherClient;
}
