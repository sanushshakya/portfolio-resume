import { socials } from "@/lib/socials";

// Icon-only social links. Each target is at least 44x44 px (WCAG touch size)
// and the icons never hide at any breakpoint.
export function SocialIcons({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center gap-3 ${className}`}>
      {socials.map(({ label, href, icon: Icon, external }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="glass flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:text-primary sm:h-12 sm:w-12"
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
