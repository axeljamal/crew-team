import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import { Suspense } from "react";
import { Nav, NavLinks } from "@/components/Nav";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { accessGate } from "@/lib/access";
import { readConfig } from "@/lib/config";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "The Crew · Team view", template: "%s · The Crew · Team view" },
  description: "The team side of The Crew: community health, playtest briefs and the report queue.",
  robots: { index: false, follow: false },
};

/** real members' data only behind a verified Cloudflare Access sign-in; otherwise a lock, never the page */
async function AccessGate({ children }: { children: ReactNode }) {
  const gate = await accessGate(readConfig(), (await headers()).get("cf-access-jwt-assertion"), {
    ACCESS_TEAM_DOMAIN: process.env.ACCESS_TEAM_DOMAIN,
    ACCESS_AUD: process.env.ACCESS_AUD,
  });
  if (gate.ok) return children;
  return (
    <section className="board" aria-labelledby="lock-heading">
      <p className="kicker">Private</p>
      <h1 id="lock-heading" className="mb-3 font-display text-3xl font-bold">
        Team only
      </h1>
      <p className="m-0 max-w-[60ch]">{gate.reason}</p>
    </section>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={fredoka.variable}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:m-3 focus:inline-block focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:font-bold">
          Skip to content
        </a>
        <div className="mx-auto max-w-[1080px] px-4 pb-16 pt-6 sm:px-6">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="m-0 font-display text-2xl font-bold leading-tight">
                The Crew <span aria-hidden="true">·</span> <span className="text-blue">Team view</span>
              </p>
              <p className="m-0 text-sm text-pearl-soft">{"For the people running The Crew's playtests and projects."}</p>
            </div>
            <Suspense fallback={<NavLinks path={null} />}>
              <Nav />
            </Suspense>
          </header>
          <main id="main">
            <Suspense fallback={null}>
              <AccessGate>{children}</AccessGate>
            </Suspense>
          </main>
        </div>
      </body>
    </html>
  );
}
