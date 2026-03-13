import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 临时禁用认证检查以便测试
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};