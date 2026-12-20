import { NextResponse } from 'next/server';
import {
  createOwnerSessionToken,
  getSessionCookieOptions,
  isAuthConfigured,
  isOwnerRequestAuthenticated,
  isStorageConfigured,
  OWNER_COOKIE_NAME,
  verifyOwnerPassword,
} from '../../../../lib/galleryAuth';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

export async function GET(request) {
  const authenticated = await isOwnerRequestAuthenticated(request);
  return NextResponse.json(
    {
      authenticated,
      authConfigured: isAuthConfigured(),
      storageConfigured: isStorageConfigured(),
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          'Owner password is not configured on the server yet. Add ADMIN_PASSWORD in your Vercel Project Environment Variables (and .env.local locally).',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const password = typeof body?.password === 'string' ? body.password : '';
  if (!password.trim()) {
    return NextResponse.json(
      { error: 'Please enter the owner password.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyOwnerPassword(password)) {
    return NextResponse.json(
      { error: 'Incorrect owner password. Please check and try again.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const token = createOwnerSessionToken();
  const response = NextResponse.json(
    {
      ok: true,
      authenticated: true,
      storageConfigured: isStorageConfigured(),
    },
    { headers: NO_STORE_HEADERS }
  );

  response.cookies.set(OWNER_COOKIE_NAME, token, getSessionCookieOptions());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { ok: true, authenticated: false },
    { headers: NO_STORE_HEADERS }
  );
  response.cookies.set(OWNER_COOKIE_NAME, '', getSessionCookieOptions(0));
  return response;
}
