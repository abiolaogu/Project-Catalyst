import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public routes
  const publicRoutes = ["/", "/login", "/register"];

  // Allow public routes always
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Get token from cookies (middleware cannot access localStorage)
  const token = req.cookies.get("token")?.value;

  // If no token → redirect to login
  if (!token) {
    const loginUrl = new URL("/", req.url);
    loginUrl.searchParams.set("from", pathname); // redirect back after login
    return NextResponse.redirect(loginUrl);
  }

  // If token exists → allow request
  return NextResponse.next();
}

// Apply middleware to all pages except static assets, images, API routes
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
