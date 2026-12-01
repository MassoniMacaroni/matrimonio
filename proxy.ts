import { NextResponse } from "next/server";

import type { NextRequest } from "next/server";

export async function proxy(req: NextRequest) {
  const res = NextResponse.next({ request: req });
  const { pathname } = req.nextUrl;
  const isEditRoute = pathname === "/edit" || pathname.endsWith("/edit");
  const isPuckRoute = pathname.startsWith("/puck");

  if (process.env.NODE_ENV === "production") {
    if (isEditRoute || isPuckRoute || pathname.startsWith("/api/puck")) {
      return new NextResponse(null, { status: 404 });
    }
    return res;
  }

  if (req.method === "GET") {
    // Rewrite routes that match "/[...puckPath]/edit" to "/puck/[...puckPath]"
    if (pathname.endsWith("/edit")) {
      const pathWithoutEdit = pathname.slice(0, pathname.length - 5);
      const pathWithEditPrefix = `/puck${pathWithoutEdit}`;

      return NextResponse.rewrite(new URL(pathWithEditPrefix, req.url));
    }

    // Disable "/puck/[...puckPath]"
    if (isPuckRoute) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return res;
}
