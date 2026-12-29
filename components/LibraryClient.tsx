"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import { LuFileText, LuTrash2, LuArrowLeft } from "react-icons/lu";
import { MdDelete } from "react-icons/md";
import { ImSpinner2 } from "react-icons/im";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FileItem = { id: string; fileName: string; createdAt: string; pdfStatus: string };

export default function LibraryClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FileItem | null>(null);

  useEffect(() => {
    axios.get("/api/library").then((r) => setFiles(r.data)).catch(() => toast.error("Failed to load library")).finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => files.reduce<Record<string, FileItem[]>>((acc, file) => {
    const key = new Date(file.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    (acc[key] ||= []).push(file);
    return acc;
  }, {}), [files]);

  const remove = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleting(id);
    try {
      await axios.delete("/api/library", { data: { chatId: id } });
      setFiles((current) => current.filter((file) => file.id !== id));
      setDeleteTarget(null);
      toast.success("File deleted");
      await queryClient.invalidateQueries({ queryKey: ["chats-list"] });
      router.push("/chat");
    } catch {
      toast.error("Failed to delete file");
    } finally {
      setDeleting(null);
    }
  };

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
    <Button variant="ghost" onClick={() => router.back()} className="mb-8 min-h-10 gap-2 px-2"><LuArrowLeft /> Back</Button>
    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Document library</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Return to a document conversation or bring a new file into your workspace.</p></div>
      <Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"><LuFileText className="h-4 w-4"/> Upload a document</Link>
    </div>
    {loading ? <div role="status" aria-label="Loading documents" aria-busy="true" className="skeleton-group space-y-7">
      {[0, 1].map((group) => <section key={group}>
        <div className="mb-3 flex items-center gap-3"><div className="h-3.5 w-32 animate-pulse rounded-full bg-foreground/10"/><div className="h-2.5 w-16 animate-pulse rounded-full bg-muted/70"/></div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {[0, 1, 2].map((item) => <div key={item} className="flex items-center gap-3 border-b border-border/70 p-3 last:border-0 sm:gap-4 sm:p-4">
            <div className="flex h-10 w-10 shrink-0 animate-pulse items-center justify-center rounded-xl border border-border bg-secondary"><div className="h-4 w-4 rounded bg-muted"/></div>
            <div className="min-w-0 flex-1 space-y-2"><div className={`h-3.5 ${item === 1 ? "w-2/5" : "w-1/2"} animate-pulse rounded-full bg-foreground/10`}/><div className="h-2.5 w-24 animate-pulse rounded-full bg-muted/70"/></div>
            <div className="hidden h-9 w-24 animate-pulse rounded-lg border border-border bg-background sm:block"/><div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-muted/60"/>
          </div>)}
        </div>
      </section>)}
    </div> : files.length === 0 ? <div className="glass-surface rounded-2xl border-dashed px-6 py-14 text-center sm:py-20"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary text-foreground"><LuFileText className="h-5 w-5"/></div><h2 className="mt-4 text-lg font-semibold text-foreground">Your library is ready for a first document.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Upload a supported file to start a conversation. Your documents will appear here for quick access.</p><Link href="/" className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-accent">Upload a document</Link></div> : <div className="space-y-7">{Object.entries(groups).reverse().map(([date, items]) => <section key={date}><div className="mb-3 flex items-center gap-3"><h2 className="text-sm font-semibold text-foreground">{date}</h2><span className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "document" : "documents"}</span></div><div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">{items.map((file) => <article key={file.id} className="flex flex-wrap items-center gap-3 border-b border-border/70 p-3 transition-colors last:border-b-0 hover:bg-muted/30 sm:flex-nowrap sm:gap-4 sm:p-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-foreground"><LuFileText className="h-5 w-5" /></div><div className="min-w-0 flex-1"><h3 className="break-words font-medium" title={file.fileName}>{file.fileName}</h3><p className="mt-1 text-xs text-muted-foreground">{file.pdfStatus === "PROCESSING" ? <span role="status" className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500"/>Processing…</span> : "Document"}</p></div><div className="ml-13 flex w-full shrink-0 items-center gap-2 sm:ml-0 sm:w-auto"><Button variant="outline" size="sm" className="min-h-10 flex-1 sm:flex-none" onClick={() => router.push("/chat/" + file.id)}>Open chat</Button><button aria-label={"Delete " + file.fileName} onClick={() => setDeleteTarget(file)} disabled={deleting === file.id} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"><LuTrash2 className="h-4 w-4" /></button></div></article>)}</div></section>)}</div>}
    <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && !deleting && setDeleteTarget(null)}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Delete file</DialogTitle>
          <DialogDescription>Are you sure you want to delete this file?</DialogDescription>
        </DialogHeader>
        <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4">
          <div className="shrink-0 rounded-lg bg-destructive/10 p-2"><MdDelete className="h-5 w-5 text-destructive" /></div>
          <div className="min-w-0"><h3 className="break-words text-sm font-bold">Delete &quot;{deleteTarget?.fileName}&quot;</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">This permanently removes the uploaded file from your Library. Your chat, messages, notes, and search data will remain available.</p></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={!!deleting}>Cancel</Button>
          <Button variant="destructive" onClick={remove} disabled={!!deleting}>{deleting && <ImSpinner2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}Delete file</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </main>;
}
