import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Only protect customer routes
  if (path.startsWith('/customer')) {
     // Allow public access to register and verify
     if (path === '/customer' || path === '/customer/register' || path === '/customer/verify') {
         return NextResponse.next()
     }

     // In a real app we would check a secure httpOnly cookie.
     // Getting localStorage from middleware is impossible as middleware runs on server/edge.
     // Since this is a prototype using localStorage for session, we MUST implement the check in a Client Layout or Client Component Wrapper.
     // Middleware cannot access localStorage.
     // So we'll skip middleware enforcement for this Prototype architecture and rely on the `useCustomerSession` hook checks in pages or Layout.
     // However, the requirement asked for "Strict Customer Flow Enforcement... Use middleware or layout guard".
     // Proper way for Middleware: Cookies.
     // Since we don't have cookies set up in the login flow (we returned ID to client to save in localStorage),
     // I will opt for a robust Client-Side Guard in the `CustomerLayout` or a wrapper component.
     // BUT, to satisfy "Middleware" feeling, we can assume a cookie exists if we updated the login action to set one.
     // Let's stick to Layout Guard as middleware with localStorage is impossible.
     
     // I will leave this file empty-ish or just logging, and implement the guard in `useCustomerSession` or Layout.
     return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/customer/:path*',
}
