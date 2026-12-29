// UI REDESIGN
import React, { memo } from "react";
import { LuSearch, LuX } from "react-icons/lu";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const SearchBar = memo(({ value, onChange }: Props) => (
  <div className="relative mb-3">
    <LuSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
    <input
      type="text"
      aria-label="Search chats"
      placeholder="Search chats..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-lg border border-border bg-muted pl-8 pr-9 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-primary/60 focus-visible:ring-0"
    />
    {value && (
      <button
        type="button"
        aria-label="Clear chat search"
        onClick={() => onChange("")}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <LuX className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
));

SearchBar.displayName = "SearchBar";
export default SearchBar;
