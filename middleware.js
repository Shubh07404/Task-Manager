import { NextResponse } from 'next/server';

export function middleware(request) {
  const path = request.nextUrl.pathname;
  const isPublicPath = path === '/login' || path.startsWith('/api/auth');
  const token = request.cookies.get('erp_auth_token')?.value || '';

  // Redirect to login if unauthenticated
  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  // Redirect to dashboard if already logged in
  if (isPublicPath && token && path === '/login') {
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }
}

export const config = {
  matcher: ['/', '/tasks', '/analytics', '/admin', '/kanban', '/resources', '/login']
};