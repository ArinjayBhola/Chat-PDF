// UI REDESIGN
"use client";

import { uploadToS3 } from "@/lib/s3";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { FaInbox } from "react-icons/fa";
import { useOptionalChatWorkspace } from "@/components/providers/ChatWorkspaceContext";
import { showFreeUploadLimitToast } from "@/components/UploadLimitToast";

type Props = {
  isPro: boolean;
  chatCount: number;
  children?: ({ isUploading, isDragActive, isDisabled }: { isUploading: boolean; isDragActive: boolean; isDisabled: boolean }) => React.ReactNode;
};

const FileUpload = ({ isPro, chatCount, children }: Props) => {
  const [uploading, setUploading] = useState(false);
  const workspace = useOptionalChatWorkspace();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async ({ file_key, file_name }: { file_key: string; file_name: string }) => {
      const response = await axios.post("/api/create-chat", {
        file_key,
        file_name,
      });
      return response.data;
    },
  });

  const isFreeLimitReached = !isPro && chatCount >= 3;
  const isUploading = uploading || isPending || Boolean(workspace?.uploadInProgress);
  const isDisabled = isFreeLimitReached || isUploading;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
      "text/plain": [".txt"],
      "text/markdown": [".md"],
      "text/csv": [".csv"],
      "application/json": [".json"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/gif": [".gif"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    noClick: isDisabled,
    noKeyboard: isDisabled,
    onDrop: async (acceptedFiles) => {
      if (isFreeLimitReached) {
        showFreeUploadLimitToast();
        return;
      }
      if (isUploading) return;
      const file = acceptedFiles[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size should be less than 10MB");
        return;
      }
      try {
        setUploading(true);
        workspace?.setUploadInProgress(true);
        const data = await uploadToS3(file);
        if (!data?.file_key || !data?.file_name) {
          toast.error("Something went wrong");
          return;
        }
        const { chat_id } = await mutateAsync(data);
        toast.success("Chat Created");
        queryClient.invalidateQueries({ queryKey: ["chats-list"] });
        router.push(`/chat/${chat_id}`);
      } catch (error) {
        const axiosError = error as { response?: { status: number } };
        if (axiosError.response?.status === 403) {
          toast.error("Free limit reached! Upgrade to Pro to upload more.");
        } else {
          toast.error("Error uploading or creating chat");
        }
        console.error(error);
      } finally {
        setUploading(false);
        workspace?.setUploadInProgress(false);
      }
    },
  });

  if (children) {
    return (
      <div {...getRootProps({ onClick: () => { if (isFreeLimitReached && !isUploading) showFreeUploadLimitToast(); }, onKeyDown: (event) => { if (isFreeLimitReached && !isUploading && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); showFreeUploadLimitToast(); } } })} className="w-full">
        <input {...getInputProps({ disabled: isDisabled })} />
        {children({ isUploading, isDragActive, isDisabled })}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps({ role: isFreeLimitReached ? "button" : undefined, tabIndex: isFreeLimitReached ? 0 : undefined, "aria-label": isFreeLimitReached ? "Free upload limit reached. Upgrade to Pro to upload more." : undefined, onClick: () => { if (isFreeLimitReached && !isUploading) showFreeUploadLimitToast(); }, onKeyDown: (event) => { if (isFreeLimitReached && !isUploading && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); showFreeUploadLimitToast(); } } })}
        className={`group relative flex flex-col items-center justify-center rounded-2xl border border-dashed py-12 transition-colors duration-200
          ${
            isFreeLimitReached
              ? "border-primary/25 bg-primary/[0.03] cursor-pointer hover:border-primary/45 hover:bg-primary/[0.06]"
              : isUploading
              ? "border-border bg-muted/30 cursor-wait"
              : isDragActive
              ? "border-primary bg-primary/5 cursor-pointer"
              : "border-border bg-muted/20 hover:border-primary/60 hover:bg-primary/5 cursor-pointer"
          }`}>
        <input {...getInputProps({ disabled: isDisabled })} />

        {isUploading ? (
          <div className="flex flex-col items-center animate-in fade-in duration-300">
            <div className="relative flex h-10 w-10">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/30 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-10 w-10 bg-primary/20 flex items-center justify-center border border-primary/40">
                <span className="w-3.5 h-3.5 bg-primary rounded-full animate-pulse" />
              </span>
            </div>
            <p className="mt-4 text-sm font-semibold text-foreground">Processing your file...</p>
            <p className="mt-1 text-xs text-muted-foreground">Uploading to secure storage...</p>
          </div>
        ) : isFreeLimitReached ? (
          <div className="flex flex-col items-center">
            <div className="rounded-full bg-muted p-4 shadow-sm border border-border">
              <FaInbox className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="mt-4 text-sm font-bold text-foreground">Free limit reached</p>
            <p className="mt-1 text-xs text-muted-foreground max-w-[200px] text-center mb-4">
              You can only upload 3 files on the free plan.
            </p>
            <p className="text-sm font-semibold text-primary hover:text-primary/80 hover:underline transition-colors">
              Upgrade to upload more
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border border-border transition-colors duration-200 ${isDragActive ? 'bg-primary/10 text-primary' : 'bg-card text-muted-foreground group-hover:text-primary'}`}>
              <FaInbox className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm font-semibold text-foreground">
              {isDragActive ? "Drop to upload" : "Drop file here or click to browse"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">PDF, DOCX, TXT, images & more (up to 10MB)</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
