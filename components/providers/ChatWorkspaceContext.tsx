"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type ChatWorkspaceSettings = {
  isPro: boolean;
  chatCount: number;
};

type ChatWorkspaceValue = ChatWorkspaceSettings & {
  uploadInProgress: boolean;
  setUploadInProgress: (value: boolean) => void;
};

const ChatWorkspaceContext = createContext<ChatWorkspaceValue | null>(null);

export function ChatWorkspaceProvider({
  value,
  children,
}: {
  value: ChatWorkspaceSettings;
  children: ReactNode;
}) {
  const [uploadInProgress, setUploadInProgress] = useState(false);
  return (
    <ChatWorkspaceContext.Provider value={{ ...value, uploadInProgress, setUploadInProgress }}>
      {children}
    </ChatWorkspaceContext.Provider>
  );
}

export function useChatWorkspace() {
  const value = useContext(ChatWorkspaceContext);
  if (!value) throw new Error("useChatWorkspace must be used inside ChatWorkspaceProvider");
  return value;
}

export function useOptionalChatWorkspace() {
  return useContext(ChatWorkspaceContext);
}
