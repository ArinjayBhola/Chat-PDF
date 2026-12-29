// UI REDESIGN
import React, { memo } from "react";
import UpgradeButton from "../UpgradeButton";

type Props = {
  isPro: boolean;
  chatCount: number;
};

const SidebarFooter = memo(({ isPro, chatCount }: Props) => (
  <div className="mt-4 pt-4 border-t border-sidebar-border flex flex-col gap-4">
    <div className="px-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
        {isPro ? "Pro Plan Active" : `${chatCount} / 3 Uploads Used`}
      </p>
      {!isPro && (
        <div className="w-full bg-sidebar-border h-1.5 rounded-md mb-2.5 overflow-hidden">
          <div
            className={`h-full rounded-md transition-all duration-500 ${chatCount >= 3 ? "bg-destructive" : "bg-primary"}`}
            style={{ width: `${Math.min((chatCount / 3) * 100, 100)}%` }}
          />
        </div>
      )}
      <UpgradeButton isPro={isPro} />
    </div>
  </div>
));

SidebarFooter.displayName = "SidebarFooter";

export default SidebarFooter;
