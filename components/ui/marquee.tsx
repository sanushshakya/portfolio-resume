import React from "react";

interface MarqueeProps {
  children: React.ReactNode;
  reverse?: boolean;
  duration?: number;
  className?: string;
}

export function Marquee({
  children,
  reverse = false,
  duration = 40,
  className = "",
}: MarqueeProps) {
  return (
    <div
      className={`marquee flex overflow-hidden ${className}`}
      style={{ ["--marquee-duration" as string]: `${duration}s` }}
    >
      <div
        className={`marquee-track flex w-max ${reverse ? "marquee-reverse" : ""}`}
      >
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
