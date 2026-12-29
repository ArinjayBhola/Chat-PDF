"use client";

import React from "react";
import Link from "next/link";
import { FiMessageCircle, FiUpload, FiSearch, FiLoader } from "react-icons/fi";
import FileUpload from "@/components/FileUpload";
import { useChatWorkspace } from "@/components/providers/ChatWorkspaceContext";

const ChatPage = () => {
  const { isPro, chatCount } = useChatWorkspace();
  const freeLimitReached = !isPro && chatCount >= 3;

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
          <FileUpload isPro={isPro} chatCount={chatCount}>
            {({ isUploading, isDragActive, isDisabled }) => (
              <div className={`group min-h-[132px] rounded-xl border p-4 text-left transition-colors ${isDragActive ? "border-primary bg-primary/10" : "border-border bg-card"} ${isDisabled ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:border-primary/50 hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"}`} aria-disabled={isDisabled}>
                <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground">{isUploading ? <FiLoader className="h-4 w-4 animate-spin" /> : <FiUpload className="h-4 w-4" />}</span>
                <span className="block text-sm font-semibold text-foreground">{isUploading ? "Uploading document…" : freeLimitReached ? "Free upload limit reached" : isDragActive ? "Drop to upload" : "Upload a document"}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{freeLimitReached ? "Upgrade your plan to upload another document." : isUploading ? "Your document is being added to the workspace." : isDragActive ? "Release the file to add it to this workspace." : "Choose or drop a file to start a new document conversation."}</span>
              </div>
            )}
          </FileUpload>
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
