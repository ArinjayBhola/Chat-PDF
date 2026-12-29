import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import AuthShell from "@/components/auth/AuthShell";
import AuthRouteView from "@/components/auth/AuthRouteView";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) redirect("/");

  return <AuthShell><AuthRouteView />{children}</AuthShell>;
}
