"use client";

import { LockKeyhole, X } from "lucide-react";
import toast from "react-hot-toast";
import UpgradeButton from "@/components/UpgradeButton";

export function showFreeUploadLimitToast() {
  toast.custom(
    (item) => (
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto w-[min(25rem,calc(100vw-2rem))] rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xl transition-all duration-200 ${item.visible ? "toast-enter translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LockKeyhole aria-hidden="true" size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">Free upload limit reached</p>
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-destructive">3 / 3 USED</span>
            </div>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              You’ve used all 3 free uploads. Upgrade to Pro to add more document chats.
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss upload limit message"
            onClick={() => toast.dismiss(item.id)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>
        <div className="mt-3 pl-[52px]">
          <UpgradeButton isPro={false} />
        </div>
      </div>
    ),
    { id: "free-upload-limit", duration: 6000, position: "top-right" },
  );
}
