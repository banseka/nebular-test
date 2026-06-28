import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    if (!token) return NextResponse.next();

    const role = token.role;
    const path = req.nextUrl.pathname;

    if (path.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (path.startsWith("/coach") && role !== "COACH") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (path.startsWith("/my-programs") && role !== "STUDENT") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (path.startsWith("/programs") && role !== "STUDENT") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/auth/signin",
    },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/coach/:path*", "/my-programs/:path*", "/programs"],
};
