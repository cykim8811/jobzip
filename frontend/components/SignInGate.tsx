"use client";

import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/lib/identity";
import { SignInLink } from "./SignIn";

/**
 * 로그인한 본인만 쓰는 페이지(자료함/이력 정리/자소서 쓰기) 공통 게이트.
 * 정적 SPA라 서버에서 막을 수 없으니 클라이언트에서 /api/me 결과로 분기한다.
 */
export function SignInGate({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const me = useMe();

  if (me === undefined) {
    return (
      <div className="space-y-3 pt-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (me === null) {
    return (
      <div className="pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <div className="mt-6 flex flex-col items-start gap-3 rounded-lg border border-dashed px-5 py-6">
          <p className="text-[15px] text-muted-foreground">
            로그인하면 내 경험과 자소서를 안전하게 보관하고, 어디서든 이어서 쓸 수
            있어요. 데이터는 본인만 볼 수 있습니다.
          </p>
          <SignInLink />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
