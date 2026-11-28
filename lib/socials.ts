import { Github, Linkedin, Mail, type LucideIcon } from "lucide-react";

export const CONTACT_EMAIL = "shakyasanush7@gmail.com";

export const socials: {
  label: string;
  href: string;
  handle: string;
  icon: LucideIcon;
  external: boolean;
}[] = [
  {
    label: "GitHub",
    href: "https://github.com/sanushshakya?tab=repositories",
    handle: "github.com/sanushshakya",
    icon: Github,
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sanush-shakya-5305771aa/",
    handle: "linkedin.com/in/sanush-shakya",
    icon: Linkedin,
    external: true,
  },
  {
    label: "Email",
    href: `mailto:${CONTACT_EMAIL}`,
    handle: CONTACT_EMAIL,
    icon: Mail,
    external: false,
  },
];
