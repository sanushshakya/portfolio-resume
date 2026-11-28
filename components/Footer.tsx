"use client";

import React from "react";
import { SocialIcons } from "@/components/ui/social-icons";

const Footer = () => {
  return (
    <footer className="border-t border-border px-6 pb-8 pt-24 md:px-10">
      <p className="pill mb-6">Have a project in mind?</p>
      <a
        href="mailto:shakyasanush7@gmail.com"
        data-cursor
        data-cursor-label="Email"
        className="display text-gradient block w-fit text-[clamp(1.25rem,6vw,6rem)] [overflow-wrap:anywhere] transition-colors hover:text-primary"
      >
        shakyasanush7@gmail.com
      </a>

      <div className="mt-20 flex flex-col gap-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>© 2026 Sanush Shakya. All rights reserved.</p>
        <SocialIcons />
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-left hover:text-foreground"
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  );
};

export default Footer;
