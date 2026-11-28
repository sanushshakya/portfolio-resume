"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { navLinks } from "@/lib/nav";
import { EASE } from "@/lib/motion";
import { SocialIcons } from "@/components/ui/social-icons";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLElement>;
}

export default function MenuOverlay({
  open,
  onClose,
  returnFocusRef,
}: MenuOverlayProps) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = returnFocusRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables =
        panel.current?.querySelectorAll<HTMLElement>("a[href],button");
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      trigger?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="fixed inset-0 z-[60] flex flex-col bg-background px-6 py-5 md:px-10"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-semibold tracking-tight">
              Sanush Shakya
            </span>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              Close
            </button>
          </div>

          <nav className="flex flex-1 flex-col justify-center gap-1">
            {navLinks.map((link, i) => (
              <div key={link.href} className="overflow-hidden">
                <motion.div
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE }}
                >
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="display block text-[clamp(2.5rem,9vw,7rem)] transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              </div>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            <a href="mailto:shakyasanush7@gmail.com" className="hover:text-foreground">
              shakyasanush7@gmail.com
            </a>
            <SocialIcons />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
