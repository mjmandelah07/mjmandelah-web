"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Shell } from "@/components/shell";
import { useSession } from "@/components/session";
import { StoreProvider } from "@/components/store";
import { DashboardSkeleton } from "@/components/ui";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const { user, ready } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, router, user]);

  useEffect(() => {
    if (!user || user.role !== "INVESTOR") return;
    const allowed =
      pathname === "/" ||
      pathname === "/analytics" ||
      pathname === "/audit" ||
      pathname === "/history" ||
      pathname === "/profile" ||
      pathname === "/sales" ||
      pathname.startsWith("/sales/");
    if (!allowed) router.replace("/");
  }, [pathname, router, user]);

  if (!ready || !user) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <StoreProvider>
      <Shell>{children}</Shell>
    </StoreProvider>
  );
}
