"use client";

import React, { useCallback } from "react";

type Props = React.HTMLAttributes<HTMLDivElement> & {
  as?: "div" | "article" | "li";
};

// Glass card whose glow follows the pointer (see `.spotlight` in globals.css).
export function SpotlightCard({
  as = "div",
  className = "",
  children,
  ...rest
}: Props) {
  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, []);

  const Tag = as as React.ElementType;
  return (
    <Tag
      onPointerMove={onPointerMove}
      className={`spotlight ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
