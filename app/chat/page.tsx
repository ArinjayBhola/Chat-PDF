// UI REDESIGN
import React from "react";
import Link from "next/link";
import { FiMessageCircle, FiUpload, FiSearch } from "react-icons/fi";

const ChatPage = () => {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-y-auto bg-background px-4 py-10">
      <div className="glass-surface w-full max-w-2xl animate-in fade-in zoom-in duration-300 rounded-2xl p-6 text-center sm:p-10">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
          <FiMessageCircle className="h-5 w-5" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your workspace</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Pick up where you left off.</h2>
        <p className="mx-auto mb-8 mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Choose a conversation from the sidebar, or bring another document into your workspace.
        </p>

        <div className="mx-auto grid w-full max-w-lg gap-3 text-left sm:grid-cols-2">
          <Link href="/" className="group rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/70">
            <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground"><FiUpload className="h-4 w-4" /></span>
            <span className="block text-sm font-semibold text-foreground">Upload a document</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">Start a new document conversation.</span>
          </Link>
          <Link href="/library" className="group rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/70">
            <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground"><FiSearch className="h-4 w-4" /></span>
            <span className="block text-sm font-semibold text-foreground">Browse your library</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">Find and open an existing document.</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
