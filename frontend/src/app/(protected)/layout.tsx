import type { ReactNode } from "react";
import AppHeader from "@/components/AppHeader";
import { requireAuth } from "@/lib/server-auth";

type ProtectedLayoutProps = {
  children: ReactNode;
};

export default async function ProtectedLayout({ children }: ProtectedLayoutProps) {
  await requireAuth();
  return (
    <>
      <AppHeader />
      {children}
    </>
  );
}
