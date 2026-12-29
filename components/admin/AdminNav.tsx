"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Cpu, Files, LayoutDashboard, ShieldAlert, Users } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/documents", label: "Documents", icon: Files },
  { href: "/admin/engagement", label: "Engagement", icon: Activity },
  { href: "/admin/ai", label: "AI usage & errors", icon: Cpu },
  { href: "/admin/access-logs", label: "Access logs", icon: ShieldAlert },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto lg:flex-col">
      <p className="hidden px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground lg:block">Workspace</p>
      {links.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} prefetch={false} aria-current={active ? "page" : undefined}
            className={`group inline-flex min-h-10 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors lg:w-full ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            <Icon aria-hidden="true" size={17} strokeWidth={active ? 2.2 : 1.8} />
            <span className="whitespace-nowrap">{label}</span>
            {active && <span aria-hidden="true" className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-primary lg:block" />}
          </Link>
        );
      })}
    </nav>
  );
}
