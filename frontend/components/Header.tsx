"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { useMe } from "@/lib/identity";
import { SignInLink, SignOutLink } from "./SignIn";

const NAV = [
  { href: "/materials", label: "자료함" },
  { href: "/resume", label: "이력 정리" },
  { href: "/write", label: "자소서 쓰기" },
];

export function Header() {
  const me = useMe();
  const pathname = usePathname();

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 py-5">
      <div className="flex items-center gap-5">
        <Link
          href="/"
          className="text-[15px] font-semibold tracking-tight transition-colors hover:text-muted-foreground"
        >
          job<span className="text-primary">zip</span>
        </Link>
        {me ? (
          <nav className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = pathname === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[13px] transition-colors",
                    active
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
      <nav className="flex items-center gap-4">
        {me === undefined ? (
          <span aria-hidden className="opacity-0">
            ·
          </span>
        ) : me ? (
          <>
            <span className="text-[13px] text-muted-foreground">
              {me.display_name}
            </span>
            <SignOutLink />
          </>
        ) : (
          <SignInLink size="sm" />
        )}
      </nav>
    </header>
  );
}
