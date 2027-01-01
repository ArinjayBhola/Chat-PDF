"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Cpu, Files, LayoutDashboard, Menu, ShieldAlert, Users } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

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
  const activeLabel = links.find((link) => link.href === path)?.label ?? "Admin menu";
  const renderLinks = (closeOnNavigate = false) => links.map(({ href, label, icon: Icon }) => {
    const active = path === href;
    const link = (
      <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={`group inline-flex min-h-11 min-w-0 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
        <Icon aria-hidden="true" className="shrink-0" size={17} strokeWidth={active ? 2.2 : 1.8} />
        <span className="min-w-0 leading-5">{label}</span>
        {active && <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
      </Link>
    );
    return closeOnNavigate ? <SheetClose asChild key={href}>{link}</SheetClose> : link;
  });

  return (
    <>
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <button type="button" className="flex min-h-11 w-full min-w-0 items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Open admin navigation. Current section: ${activeLabel}`}>
              <Menu aria-hidden="true" className="shrink-0" size={18} />
              <span className="text-muted-foreground">Admin menu</span>
              <span className="ml-auto min-w-0 truncate font-semibold">{activeLabel}</span>
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[min(85vw,320px)] gap-3 p-4">
            <SheetHeader className="px-2 pb-2 pt-1 text-left">
              <SheetTitle>Admin navigation</SheetTitle>
              <SheetDescription>Choose a dashboard section.</SheetDescription>
            </SheetHeader>
            <nav aria-label="Admin navigation" className="flex flex-col gap-1">
              {renderLinks(true)}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
      <nav aria-label="Admin navigation" className="hidden lg:flex lg:flex-col lg:gap-1">
        <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
        {renderLinks()}
      </nav>
    </>
  );
}
