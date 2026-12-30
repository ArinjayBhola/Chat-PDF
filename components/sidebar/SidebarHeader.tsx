// UI REDESIGN
import React, { memo } from "react";
import { FaBars, FaLongArrowAltLeft } from "react-icons/fa";
import { LuFileText } from "react-icons/lu";
import Link from "next/link";
import { useRouter } from "next/navigation";

const SidebarHeader = memo(({ onToggle }: { onToggle: () => void }) => {
  const router = useRouter();

  return (
    <div className="mb-4 flex items-center justify-between border-b border-sidebar-border px-1 pb-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="grid size-9 place-items-center rounded-xl border border-transparent text-muted-foreground transition-colors hover:border-sidebar-border hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Go back">
          <FaLongArrowAltLeft className="w-4.5 h-4.5" />
        </button>
        <Link href="/" className="flex items-center gap-2 rounded-lg transition-transform duration-200 active:scale-[0.98]">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <LuFileText className="h-[17px] w-[17px]" />
          </span>
          <h1 className="text-base font-semibold text-foreground tracking-tight select-none">
            <span className="text-primary">Docs</span>Chat
          </h1>
        </Link>
      </div>
      <button
        className="grid size-9 place-items-center rounded-xl border border-transparent text-muted-foreground transition-colors hover:border-sidebar-border hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onToggle}
        aria-label="Toggle sidebar">
        <FaBars
          className="text-foreground"
          size={14}
        />
      </button>
    </div>
  );
});

SidebarHeader.displayName = "SidebarHeader";

export default SidebarHeader;
