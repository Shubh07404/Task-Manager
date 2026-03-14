import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request) {
  // Await the cookies (Next.js 16 requirement) and delete the token
  const cookieStore = await cookies();
  cookieStore.delete('erp_auth_token');
  
  // Instantly redirect the user back to the login screen
  return NextResponse.redirect(new URL('/login', request.url));
}