// UI REDESIGN
"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const NativePDFViewer = dynamic(() => import("./NativePDFViewer"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-label="Preparing document viewer" aria-busy="true" className="skeleton-group flex h-full w-full items-center justify-center bg-muted/20 p-5 sm:p-8">
      <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <div className="mb-8 flex items-center justify-between border-b border-border pb-4"><div className="flex items-center gap-3"><div className="h-9 w-9 animate-pulse rounded-lg bg-secondary"/><div className="space-y-2"><div className="h-3 w-32 animate-pulse rounded-full bg-foreground/10"/><div className="h-2 w-20 animate-pulse rounded-full bg-muted/70"/></div></div><div className="h-7 w-16 animate-pulse rounded-lg bg-muted/60"/></div>
        <div className="space-y-4"><div className="h-5 w-3/5 animate-pulse rounded bg-foreground/10"/><div className="h-2.5 w-full animate-pulse rounded-full bg-muted/80"/><div className="h-2.5 w-[92%] animate-pulse rounded-full bg-muted/70"/><div className="h-2.5 w-[78%] animate-pulse rounded-full bg-muted/60"/><div className="h-28 rounded-xl border border-border bg-secondary/30"/><div className="h-2.5 w-full animate-pulse rounded-full bg-muted/70"/><div className="h-2.5 w-4/5 animate-pulse rounded-full bg-muted/60"/></div>
      </div>
    </div>
  ),
});

type FileCategory = "pdf" | "document" | "spreadsheet" | "presentation" | "text" | "image";

const EXTENSION_CATEGORY: Record<string, FileCategory> = {
  ".pdf": "pdf",
  ".docx": "document",
  ".doc": "document",
  ".xlsx": "spreadsheet",
  ".xls": "spreadsheet",
  ".csv": "text",
  ".pptx": "presentation",
  ".ppt": "presentation",
  ".txt": "text",
  ".md": "text",
  ".json": "text",
  ".png": "image",
  ".jpg": "image",
  ".jpeg": "image",
  ".gif": "image",
  ".webp": "image",
};

function getCategory(fileName: string, fileUrl?: string): FileCategory {
  const ext = fileName.slice(fileName.lastIndexOf(".")).toLowerCase();
  const category = EXTENSION_CATEGORY[ext];
  if (category) return category;

  // Fallback: detect from URL (handles renamed files that lost their extension)
  if (fileUrl) {
    try {
      const urlPath = new URL(fileUrl).pathname;
      const urlExt = urlPath.slice(urlPath.lastIndexOf(".")).toLowerCase();
      const urlCategory = EXTENSION_CATEGORY[urlExt];
      if (urlCategory) return urlCategory;
    } catch {}
  }

  return "text";
}

type Props = {
  file_url: string;
  file_name: string;
  file_key?: string;
  refreshKey?: number;
};

const FileViewer = ({ file_url, file_name, file_key, refreshKey = 0 }: Props) => {
  const validUrl = file_url.replace("https// ", "https://");
  const category = getCategory(file_name, validUrl);

  if (category === "image") {
    return (
      <div className="w-full h-full flex items-center justify-center bg-card/50 overflow-auto p-4 border-l border-border backdrop-blur-sm">
        <Image
          key={refreshKey}
          src={validUrl}
          alt={file_name}
          className="max-w-full max-h-full object-contain rounded-xl shadow-lg ring-1 ring-border"
        />
      </div>
    );
  }

  if (category === "text") {
    return (
      <div className="w-full h-full border-l border-border bg-background">
        <TextFileViewer key={refreshKey} url={validUrl} fileName={file_name} />
      </div>
    );
  }

  if (category === "pdf") {
    const proxyUrl = `/api/pdf-proxy?key=${encodeURIComponent(file_key || "")}`;
    const downloadUrl = `${proxyUrl}&download=1&name=${encodeURIComponent(file_name)}`;
    return <NativePDFViewer key={refreshKey} url={proxyUrl} downloadUrl={downloadUrl} fileName={file_name} />;
  }

  // Other documents (DOCX, XLSX, PPTX)
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground bg-muted/30 gap-4 p-8 border-l border-border">
      <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-sm">
        <span className="text-primary text-2xl font-bold">!</span>
      </div>
      <p className="font-bold text-lg text-foreground tracking-tight">Preview Not Supported</p>
      <p className="text-sm text-center max-w-sm">
        We currently do not support rich previews for Microsoft Office or proprietary document formats. 
      </p>
      <a 
        href={validUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="mt-4 px-6 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-full hover:bg-primary/90 transition-colors shadow-md"
      >
        Download File
      </a>
    </div>
  );
};

function TextFileViewer({ url, fileName }: { url: string; fileName: string }) {
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.text();
      })
      .then(setContent)
      .catch(() => setError(true));
  }, [url]);

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground bg-muted/30 gap-3 p-4">
        <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center border border-destructive/20 shadow-xs">
          <span className="text-destructive text-md font-bold">!</span>
        </div>
        <p className="font-semibold text-xs text-foreground">Could not load preview</p>
        <button
          onClick={() => { setError(false); setContent(null); }}
          className="text-xs text-primary hover:text-primary/80 font-bold transition-colors cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  if (content === null) {
    return (
      <div role="status" aria-label="Loading document preview" aria-busy="true" className="skeleton-group flex h-full w-full items-start justify-center overflow-auto bg-muted/20 p-4 sm:p-8">
        <div className="min-h-[70%] w-full max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <div className="mb-8 space-y-2 border-b border-border pb-5"><div className="h-4 w-2/5 animate-pulse rounded bg-foreground/10"/><div className="h-2.5 w-1/4 animate-pulse rounded-full bg-muted/60"/></div>
          <div className="space-y-3.5"><div className="h-3 w-full animate-pulse rounded-full bg-muted/80"/><div className="h-3 w-[95%] animate-pulse rounded-full bg-muted/70"/><div className="h-3 w-[84%] animate-pulse rounded-full bg-muted/60"/><div className="my-7 h-24 rounded-xl border border-border bg-secondary/30"/><div className="h-3 w-full animate-pulse rounded-full bg-muted/70"/><div className="h-3 w-[90%] animate-pulse rounded-full bg-muted/60"/><div className="h-3 w-[72%] animate-pulse rounded-full bg-muted/50"/></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto bg-card p-6 border-l border-border custom-scrollbar">
      <div className="text-xs font-bold text-primary mb-4 uppercase tracking-widest border-b border-border/50 pb-2">
        {fileName}
      </div>
      <pre className="text-xs text-foreground whitespace-pre-wrap font-mono leading-relaxed bg-background p-4 rounded-lg border border-border shadow-xs">
        {content}
      </pre>
    </div>
  );
}

export default FileViewer;
