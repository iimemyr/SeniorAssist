import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Literata } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { ResumeAfterLogin } from "@/components/ResumeAfterLogin";
import { textSizeScript } from "@/lib/textSize";
import { SessionProvider } from "@/lib/useSession";
import "./globals.css";

// Body: designed by the Braille Institute for low-vision readers.
const body = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin"],
  // Next has no size-matching data for this font yet, so name the fallback ourselves.
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

// Headings: a warm reading serif.
const heading = Literata({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Each page section names itself (for example "Services | SeniorAssist"), so screen readers and tabs say where you are.
  title: { default: "SeniorAssist | Help for senior citizens", template: "%s | SeniorAssist" },
  description:
    "Find senior citizen assistance programs, community services, and helpful information in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${heading.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved text size before the first paint, so the page does not jump. */}
        <InlineScript html={textSizeScript} />
      </head>
      <body className="flex min-h-full flex-col bg-bg font-sans text-ink">
        <SessionProvider>
          <ResumeAfterLogin />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
