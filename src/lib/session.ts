import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';

const COOKIE_NAME = 'hokm_player_id';

export function getPlayerId(req?: NextRequest): string | null {
  if (req) {
    return req.cookies.get(COOKIE_NAME)?.value ?? null;
  }
  const store = cookies();
  return store.get(COOKIE_NAME)?.value ?? null;
}

export function setPlayerIdCookie(response: NextResponse, playerId: string): NextResponse {
  response.cookies.set(COOKIE_NAME, playerId, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24,
    path: '/',
  });
  return response;
}

export function mintPlayerId(): string {
  return nanoid();
}
