"use client";
import { useEffect, useState, Suspense } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import api from "@/services/api";
import { useRouter, usePathname, useSearchParams, redirect } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import DashboardLoadingSkeleton from "./Skeleton";

const Comp = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { setAuthData } = useUserStore();

  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState();

  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ✅ FIX: Ensure `window` is defined before using `window.location.origin`
  const url = searchParams?.toString() ? `?${searchParams.toString()}` : "";
  const fullUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${pathname}${url}`
      : "";

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const resp = await api.get("/profile", {
        withCredentials: true,
      });

      // console.log(resp)
      if (resp?.data?.status === "success") {
        setProfile(resp.data.data);
        setIsLoading(false);
        setAuthData(resp.data.data);

        if (fullUrl) {
          router.push(fullUrl);
        }
      } else {
        console.log("Profile fetch faied, redirecting to login")
        throw new Error("Profile fetch failed");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      console.log("Redirecting to login due to error");
      router.push("/login");

    }
  };

  if (!profile && isLoading) return <DashboardLoadingSkeleton />;

  return (
    <div>
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8 mt-20 transition-all duration-300">
          {children}
        </main>
      </div>
    </div>
  );
};

export default function AuthProtected({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense>
      <Comp>{children}</Comp>
    </Suspense>
  );
}
