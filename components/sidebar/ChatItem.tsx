// UI REDESIGN
import React, { memo } from "react";
import Link from "next/link";
import { FiFileText, FiImage, FiTrash, FiEdit2 } from "react-icons/fi";
import { LuFileSpreadsheet, LuPresentation, LuFileText, LuPin, LuPinOff, LuEllipsis, LuShare2, LuTrash2 } from "react-icons/lu";
import { cn } from "@/lib/utils";
import { ChatListItem } from "@/lib/db/schema";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";

type FileCategory = "pdf" | "document" | "spreadsheet" | "presentation" | "text" | "image";

const EXT_MAP: Record<string, FileCategory> = {
  ".pdf": "pdf",
  ".docx": "document",
  ".doc": "document",
  ".xlsx": "spreadsheet",
  ".xls": "spreadsheet",
  ".csv": "spreadsheet",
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

function getCategory(name: string): FileCategory {
  const ext = name.slice(name.lastIndexOf(".")).toLowerCase();
  return EXT_MAP[ext] || "text";
}

function FileIcon({ name, className }: { name: string; className?: string }) {
  const cat = getCategory(name);
  switch (cat) {
    case "image":
      return <FiImage className={cn("text-purple-400", className)} />;
    case "spreadsheet":
      return <LuFileSpreadsheet className={cn("text-green-400", className)} />;
    case "presentation":
      return <LuPresentation className={cn("text-orange-400", className)} />;
    case "document":
      return <LuFileText className={cn("text-blue-400", className)} />;
    case "pdf":
      return <FiFileText className={cn("text-red-400", className)} />;
    default:
      return <FiFileText className={cn("text-muted-foreground", className)} />;
  }
}

export const ChatItem = memo(
  ({
    chat,
    isActive,
    onDelete,
    onTogglePin,
  }: {
    chat: ChatListItem;
    isActive: boolean;
    onDelete: (e: React.MouseEvent, chatId: string, chatName: string) => void;
    onTogglePin?: (chatId: string, isPinned: boolean) => void;
  }) => {
    const queryClient = useQueryClient();
    const actionsRef = React.useRef<HTMLDetailsElement>(null);
    const [isActionsOpen, setIsActionsOpen] = React.useState(false);
    const [isEditing, setIsEditing] = React.useState(false);
    const [editName, setEditName] = React.useState(chat.fileName);
    const [isRenaming, setIsRenaming] = React.useState(false);

    const handleRename = async () => {
      if (editName === chat.fileName || !editName.trim()) {
        setIsEditing(false);
        setEditName(chat.fileName);
        return;
      }

      try {
        setIsRenaming(true);
        await axios.post("/api/rename-chat", {
          chatId: chat.id,
          newName: editName,
        });
        toast.success("Chat renamed!");
        queryClient.invalidateQueries({ queryKey: ["chats-list"] });
        queryClient.invalidateQueries({ queryKey: ["comparisons-list"] });
      } catch (error) {
        console.error(error);
        toast.error("Failed to rename chat");
        setEditName(chat.fileName);
      } finally {
        setIsRenaming(false);
        setIsEditing(false);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        handleRename();
      } else if (e.key === "Escape") {
        setIsEditing(false);
        setEditName(chat.fileName);
      }
    };

    React.useEffect(() => {
      if (!isActionsOpen) return;

      const closeOnOutsidePointer = (event: PointerEvent) => {
        if (!actionsRef.current?.contains(event.target as Node)) {
          actionsRef.current?.removeAttribute("open");
          setIsActionsOpen(false);
        }
      };
      const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        actionsRef.current?.removeAttribute("open");
        setIsActionsOpen(false);
        actionsRef.current?.querySelector("summary")?.focus();
      };

      document.addEventListener("pointerdown", closeOnOutsidePointer);
      document.addEventListener("keydown", closeOnEscape);
      return () => {
        document.removeEventListener("pointerdown", closeOnOutsidePointer);
        document.removeEventListener("keydown", closeOnEscape);
      };
    }, [isActionsOpen]);

    return (
      <div
        className="relative group"
        draggable={!isEditing}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", chat.id);
          e.dataTransfer.effectAllowed = "move";
        }}
      >
        <Link
          href={isEditing ? "#" : `/chat/${chat.id}`}
          onClick={(e) => isEditing && e.preventDefault()}
          className="block">
          <div
            className={cn("rounded-lg p-2 flex items-center transition-colors duration-150", {
              "bg-primary/10 text-primary font-semibold": isActive,
              "text-muted-foreground hover:bg-accent hover:text-foreground font-medium": !isActive,
            })}>
            <FileIcon name={chat.fileName} className="mr-3 w-4 h-4 flex-shrink-0" />
            {isEditing ? (
              <input
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleRename}
                onKeyDown={handleKeyDown}
                disabled={isRenaming}
                className="chat-rename-input w-full border-b border-border bg-transparent pr-6 pb-0.5 text-sm outline-none transition-colors focus:border-primary/60"
              />
            ) : (
              <p className="w-full overflow-hidden text-sm truncate whitespace-nowrap tracking-wide pr-14">
                {chat.fileName}
              </p>
            )}

          </div>
        </Link>

        <details ref={actionsRef} onToggle={(event) => setIsActionsOpen(event.currentTarget.open)} className="absolute right-2 top-1/2 z-20 -translate-y-1/2">
          <summary
            aria-label={`Actions for ${chat.fileName}`}
            title="Chat actions"
            className={cn(
              "flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden",
              { "opacity-100": isActive },
            )}
          >
            <LuEllipsis size={18} />
          </summary>
          <div role="group" aria-label={`Actions for ${chat.fileName}`} className="absolute right-0 top-full z-50 mt-1 w-44 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl">
            {onTogglePin && <button type="button" onClick={(e) => { e.stopPropagation(); actionsRef.current?.removeAttribute("open"); onTogglePin(chat.id, chat.isPinned !== "true"); }} className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {chat.isPinned === "true" ? <LuPinOff size={15} /> : <LuPin size={15} />}
              {chat.isPinned === "true" ? "Unpin chat" : "Pin chat"}
            </button>}
            <button type="button" onClick={(e) => { e.stopPropagation(); actionsRef.current?.removeAttribute("open"); setIsEditing(true); }} className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <FiEdit2 size={15} /> Rename chat
            </button>
            {isActive && <>
              <button type="button" onClick={(e) => { e.stopPropagation(); actionsRef.current?.removeAttribute("open"); window.dispatchEvent(new CustomEvent("chat-menu-action", { detail: { chatId: chat.id, action: "share" } })); }} className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <LuShare2 size={15} /> Share chat
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); actionsRef.current?.removeAttribute("open"); window.dispatchEvent(new CustomEvent("chat-menu-action", { detail: { chatId: chat.id, action: "clear" } })); }} className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive">
                <LuTrash2 size={15} /> Clear chat
              </button>
            </>}
            <button type="button" onClick={(e) => { actionsRef.current?.removeAttribute("open"); onDelete(e, chat.id, chat.fileName); }} className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive">
              <FiTrash size={15} /> Delete chat
            </button>
          </div>
        </details>
      </div>
    );
  },
);
ChatItem.displayName = "ChatItem";

export const CollapsedChatItem = memo(({ chat, isActive }: { chat: ChatListItem; isActive: boolean }) => (
  <Link
    key={chat.id}
    href={`/chat/${chat.id}`}
    className="relative block"
  >
    <div
      className={cn(
        "p-2 rounded-lg transition-colors flex items-center justify-center",
        isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}>
      <FileIcon name={chat.fileName} className="w-5 h-5" />
    </div>
  </Link>
));
CollapsedChatItem.displayName = "CollapsedChatItem";
