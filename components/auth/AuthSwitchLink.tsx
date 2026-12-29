"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

type AuthSwitchLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
};

export default function AuthSwitchLink({ href, children, onClick, ...props }: AuthSwitchLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, "", href);
  };

  return <a href={href} onClick={handleClick} {...props}>{children}</a>;
}
