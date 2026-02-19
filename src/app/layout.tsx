import type { Metadata } from "next";
import Link from "next/link";
import { Manrope, Space_Grotesk } from "next/font/google";
import { Globe2, House, Newspaper, Settings } from "lucide-react";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { env } from "@/lib/env";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: `${env.NEXT_PUBLIC_APP_NAME} | Deutsche News-Aggregation`,
  description:
    "Metadaten-basierter News-Aggregator für den deutschsprachigen Raum. Keine Volltexte, nur Quellenlinks.",
};

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-display",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const navLinks = [
    { href: "/", label: "Start", icon: House },
    { href: "/sources", label: "Quellen", icon: Newspaper },
    { href: "/international", label: "International", icon: Globe2 },
    { href: "/admin", label: "Admin", icon: Settings },
  ];

  return (
    <html lang="de" suppressHydrationWarning>
      <body className={`${sans.variable} ${display.variable} min-h-screen antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="mx-auto max-w-7xl px-4 pb-16 lg:px-8">
            <header className="glass-panel sticky top-3 z-40 mb-8 mt-3 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href="/"
                  className="group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors"
                >
                  <span className="from-primary to-accent inline-flex size-8 items-center justify-center rounded-lg bg-gradient-to-br text-sm font-bold text-white shadow-md">
                    NK
                  </span>
                  <div>
                    <p className="font-display text-base leading-none font-semibold">
                      {env.NEXT_PUBLIC_APP_NAME}
                    </p>
                    <p className="text-muted-foreground text-[11px]">Meta-News Dashboard</p>
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-1">
                  {navLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.href} href={item.href} className="nav-link">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="size-3.5" />
                          {item.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                <ThemeToggle />
              </div>
            </header>
            <main>{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
