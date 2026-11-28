import "./globals.css";
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Loader from "@/components/Loader";
import MotionProvider from "@/components/MotionProvider";
import ScrollProgress from "@/components/ScrollProgress";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600"], // the only display weight used (.display and font-semibold)
  variable: "--font-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const siteUrl = "https://sanushshakya.com.np";
const title = "Sanush Shakya | AI & Full-Stack Engineer";
const description =
  "AI and full-stack engineer in Harlow, UK. LLM-powered applications and multi-tenant SaaS platforms with Python, Django, React and AWS. MSc IT, University of the West of Scotland.";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sanush Shakya",
  jobTitle: "AI & Full-Stack Engineer",
  url: siteUrl,
  worksFor: { "@type": "Organization", name: "M18 Foods" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of the West of Scotland" },
  address: { "@type": "PostalAddress", addressLocality: "Harlow", addressCountry: "GB" },
  sameAs: [
    "https://www.linkedin.com/in/sanush-shakya-5305771aa/",
    "https://github.com/sanushshakya",
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  colorScheme: "dark",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: title,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before first paint: tells CSS the intro loader will be skipped
            (repeat visit this session, or reduced motion) so the hero headline
            can start straight away. Allowed by the CSP ('unsafe-inline'). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('loader-seen')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('loader-skip')}catch(e){}",
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeProvider
          attribute="class"
          forcedTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <MotionProvider>
            <Loader />
            <ScrollProgress />
            <Cursor />
            <Navbar />
            {children}
            <Footer />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
