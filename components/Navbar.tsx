"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { Menu as MenuIcon, MessageCircle } from "lucide-react";
import MenuOverlay from "@/components/MenuOverlay";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 text-white mix-blend-difference md:px-10">
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Sanush Shakya
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-3">
          <Link
            href="/#contact"
            aria-label="Let's talk"
            className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-white/70 px-3 text-sm transition-colors hover:bg-white hover:text-black sm:px-5"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Let&apos;s talk</span>
          </Link>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black sm:px-5"
          >
            <MenuIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            Menu
          </button>
        </nav>
      </header>
      <MenuOverlay open={open} onClose={close} returnFocusRef={triggerRef} />
    </>
  );
};

export default Navbar;
