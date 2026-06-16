"use client";

import Link from "next/link";
import { ArrowRight, FileText, FolderInput, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMe } from "@/lib/identity";
import { signInHref } from "@/lib/identity";

const STEPS = [
  {
    icon: FolderInput,
    title: "1. 다 때려넣기",
    body: "그동안의 경험, 프로젝트, 수상, 예전에 쓴 자소서를 형식 없이 자료함에 던져넣어요. 정리는 나중에.",
  },
  {
    icon: Sparkles,
    title: "2. 경력 정리본 합성",
    body: "흩어진 자료를 한 번에 정리해서 핵심 역량·경험 자산·정량 성과로 묶은 정리본을 만들어요. 이직용 경력기술서 뼈대로도.",
  },
  {
    icon: FileText,
    title: "3. 자소서 한 번에",
    body: "채용공고와 문항만 붙여넣으면, 그 회사가 원하는 인재상을 분석해 내 경험과 연결한 맞춤 초안을 써줘요.",
  },
];

export function Landing() {
  const me = useMe();

  const primaryHref = me ? "/materials" : signInHref("/materials");
  const primaryLabel = me ? "자료함으로 시작하기" : "coders.kr로 시작하기";

  return (
    <div className="space-y-16">
      <section className="pt-10 sm:pt-16">
        <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          취준 · 이직을 위한 경험 정리 도구
        </p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.6rem]">
          경험은 한 번에 정리,
          <br />
          자소서는 공고만 붙이면 끝.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          그동안 쓴 자소서와 경험을 다 모아두면, 한 번에 깔끔한 경력 정리본으로
          합성해요. 새 자소서는 채용공고를 붙여넣기만 하면 그 기관을 분석해서
          내 경험으로 써줍니다. 회사마다 매번 처음부터 쓰지 마세요.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={primaryHref} className={cn(buttonVariants({ size: "lg" }))}>
            {primaryLabel}
            <ArrowRight className="size-4" />
          </Link>
          {me ? (
            <Link
              href="/write"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              바로 자소서 쓰기
            </Link>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div
            key={s.title}
            className="rounded-xl bg-card p-5 ring-1 ring-foreground/10"
          >
            <s.icon className="size-5 text-primary" />
            <h2 className="mt-3 text-[15px] font-semibold tracking-tight">
              {s.title}
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
              {s.body}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-dashed px-6 py-7">
        <h2 className="text-[15px] font-semibold tracking-tight">
          왜 jobzip인가요?
        </h2>
        <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-muted-foreground">
          <li>
            · 자소설닷컴처럼 회사를 일일이 찾아 헤맬 필요 없이,{" "}
            <span className="text-foreground">공고를 그대로 붙여넣으면</span> 됩니다.
          </li>
          <li>
            · 한 번 모아둔 경험은 계속 쌓여서, 다음 지원부터는 더 빨라져요.
          </li>
          <li>
            · 사기업 실적 보고·KPI 정리, 이직용 경력기술서에도 그대로 씁니다.
          </li>
        </ul>
      </section>
    </div>
  );
}
