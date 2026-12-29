// UI REDESIGN
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { LuUndo2 } from "react-icons/lu";

type UndoToastProps = {
  message: string;
  toastId: string;
  duration?: number;
  onUndo: () => void;
  onExpire: () => void;
};

export function UndoToast({ message, toastId, duration = 5000, onUndo, onExpire }: UndoToastProps) {
  const [remaining, setRemaining] = useState(duration);
  const completedRef = useRef(false);
  const callbacksRef = useRef({ onUndo, onExpire });
  callbacksRef.current = { onUndo, onExpire };

  const finish = useCallback((action: "undo" | "expire") => {
    if (completedRef.current) return;
    completedRef.current = true;
    toast.dismiss(toastId);
    if (action === "undo") callbacksRef.current.onUndo();
    else callbacksRef.current.onExpire();
  }, [toastId]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 100) {
          clearInterval(interval);
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    const timeout = setTimeout(() => {
      finish("expire");
    }, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [duration, finish]);

  const progress = remaining / duration;
  const seconds = Math.ceil(remaining / 1000);

  return (
    <div className="flex w-full flex-wrap items-center gap-2.5 sm:flex-nowrap sm:gap-3">
      <div className="min-w-0 flex-1 basis-full sm:basis-auto">
        <p className="text-sm font-medium text-foreground truncate">{message}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{seconds}s to undo</p>
      </div>
      <button
        type="button"
        onClick={() => finish("undo")}
        className="flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 shrink-0"
      >
        <LuUndo2 className="w-3.5 h-3.5" />
        Undo
      </button>
      <button
        type="button"
        onClick={() => finish("expire")}
        className="min-h-9 whitespace-nowrap rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 shrink-0"
      >
        Delete Now
      </button>
      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-muted overflow-hidden rounded-b-lg">
        <div
          className="h-full bg-primary transition-all duration-100 ease-linear"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}

type UndoableActionOptions = {
  message: string;
  duration?: number;
  onUndo: () => void;
  onConfirm: () => void;
};

let undoToastSequence = 0;

export function showUndoToast({ message, duration = 5000, onUndo, onConfirm }: UndoableActionOptions) {
  const toastId = `undo-${Date.now()}-${++undoToastSequence}`;

  toast.custom(
    (t) => (
      <div
        className={`${
          t.visible ? "animate-in slide-in-from-bottom-5 fade-in-0" : "animate-out slide-out-to-right-5 fade-out-0"
        } relative w-[min(calc(100vw-2rem),34rem)] rounded-xl border border-border bg-background p-3 shadow-xl pointer-events-auto sm:p-4`}
      >
        <UndoToast
          message={message}
          toastId={toastId}
          duration={duration}
          onUndo={onUndo}
          onExpire={onConfirm}
        />
      </div>
    ),
    {
      id: toastId,
      // UndoToast owns the timer so dismiss/confirm can only run once.
      duration: Infinity,
      position: "bottom-center",
    }
  );

  return toastId;
}
