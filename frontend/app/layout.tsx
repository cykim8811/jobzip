import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";

import { DevDeployBadge } from "@/components/DevDeployBadge";
import { Header } from "@/components/Header";
import { WarmingBar } from "@/components/WarmingBanner";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata = {
  title: "jobzip — 경험 한 번에 정리, 자소서 한 번에",
  description:
    "그동안 쓴 경험과 자소서를 다 때려넣으면 경력 정리본으로 합성하고, 채용공고만 붙이면 맞춤 자소서 초안을 써주는 취준·이직 도구.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>
        <WarmingBar />
        <DevDeployBadge />
        <div className="mx-auto max-w-3xl px-6 sm:px-8 pb-16">
          <Header />
          <main>{children}</main>
          <footer className="mt-20 border-t pt-6 text-[12px] text-muted-foreground leading-relaxed">
            Hosted on{" "}
            <a
              href="https://coders.kr"
              className="font-medium text-foreground/80 underline-offset-4 hover:underline"
            >
              coders.kr
            </a>
          </footer>
        </div>
      </body>
    </html>
  );
}
