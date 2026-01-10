"use client";

import { Toaster } from "react-hot-toast";
import { NavigationProvider } from "@/components/layout/NavigationContext";
import { usePathname } from "next/navigation";
import AuthProtected from "@/components/layout/AuthProtected";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = [
    "/login",
    "/register",
    "/verify",
    "/success",
    "/otp-form",
    "/phone-form",
    "/verify-form",
    "/forgot-password",
    "/reset-password",
    "/forgot-success",
  ].includes(pathname);

  return (
    <>
      <Toaster position="top-right" reverseOrder={true} />
      <NavigationProvider>
        {isAuthPage ? children : <AuthProtected>{children}</AuthProtected>}
      </NavigationProvider>
    </>
  );
}
