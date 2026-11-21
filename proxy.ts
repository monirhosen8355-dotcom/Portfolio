import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) return NextResponse.next();

  const password = process.env.ADMIN_PASSWORD;
  if (!password) return NextResponse.next();

  const authorization = request.headers.get("authorization");
  if (authorization?.startsWith("Basic ")) {
    try {
      const decoded = atob(authorization.slice(6));
      const separator = decoded.indexOf(":");
      const received = separator >= 0 ? decoded.slice(separator + 1) : "";
      if (received === password) return NextResponse.next();
    } catch {
      // Invalid Basic credentials fall through to a fresh authentication challenge.
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Portfolio Admin"' },
  });
}

export const config = {
  matcher: ["/admin/:path*"],
};
