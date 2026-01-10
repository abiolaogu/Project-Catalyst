import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";
import api from "./services/api";

const publicRoutes = ["/login", "/register", "/verify", '/success', '/otp-form', '/phone-form', '/verify-form'];

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Check if current route is public
  const isPublicRoute = publicRoutes.includes(path);
  try {
    // // Get authentication cookie
    // const authToken = req.cookies.get("auth-token")?.value;

    const cookie = (await cookies()).get("connect.sid");
    console.log("cookie :::", cookie);

    const resp = await api.get("/profile", {
      withCredentials: true,
      headers: {
        Cookie: `${cookie?.name}=${cookie?.value}`,
      },
    });

    console.log("resp?.status :::", resp?.data);

    if (resp?.data?.status === "success") {
      // Allow the request to continue for authenticated users or public routes
      const response = NextResponse.next();
      // Set a custom header with the response data
      return NextResponse.redirect(new URL("/", req.url))
      // response.headers.set("x-auth-data", JSON.stringify(resp.data));
      return response;
    } 
    else {
      throw new Error("Not authenticated");
    }
  } catch (error) {
    console.log("error :::", error);
    // If the route is not public and the user is not authenticated, redirect to login
    if (!isPublicRoute) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // If the user is authenticated and trying to access a public route, redirect to dashboard
    if (isPublicRoute) {
      // return NextResponse.redirect(new URL("/", req.url));
      return NextResponse.next();
    }
  }
}

// Routes Middleware should run on (all routes except static files and API routes)
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
