// UI REDESIGN
import React, { memo } from "react";
import UpgradeButton from "../UpgradeButton";

type Props = {
  isPro: boolean;
  chatCount: number;
};

const SidebarFooter = memo(({ isPro, chatCount }: Props) => (
  <div className="mt-4 border-t border-sidebar-border pt-3">
    <div className="rounded-xl border border-sidebar-border bg-card/70 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="app-eyebrow">{isPro ? "Pro plan" : "Free plan"}</p>
        <span className="text-xs font-medium tabular-nums text-muted-foreground">{isPro ? "Unlimited" : `${chatCount} / 3`}</span>
      </div>
      {!isPro && (
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-sidebar-border">
          <div
            className={`h-full rounded-full transition-all duration-500 ${chatCount >= 3 ? "bg-destructive" : "bg-primary"}`}
            style={{ width: `${Math.min((chatCount / 3) * 100, 100)}%` }}
          />
        </div>
      )}
      {isPro ? <p className="text-xs text-muted-foreground">Your documents are ready when you are.</p> : <UpgradeButton isPro={isPro} />}
    </div>
  </div>
));

SidebarFooter.displayName = "SidebarFooter";

export default SidebarFooter;
