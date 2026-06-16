"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, RefreshCw, Sparkles, Wand2 } from "lucide-react";

import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  fetchMaterials,
  fetchProfile,
  organizeProfile,
  type Profile,
} from "@/lib/api";

export function Resume() {
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [materialCount, setMaterialCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchProfile().then(setProfile);
    fetchMaterials().then((m) => setMaterialCount(m.length));
  }, []);

  async function onOrganize() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const p = await organizeProfile();
      setProfile(p);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function onCopy() {
    if (!profile) return;
    await navigator.clipboard.writeText(profile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const noMaterials = materialCount === 0;

  return (
    <div className="space-y-8 pt-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            이력 정리
          </h1>
          <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            자료함에 모은 경험·자소서를 한 번에 합성해 핵심 역량과 경험 자산으로
            정리해요. 자료를 추가한 뒤 다시 정리하면 갱신됩니다.
          </p>
        </div>
        {profile !== undefined ? (
          <Button onClick={onOrganize} disabled={busy || noMaterials} size="sm">
            {busy ? (
              <>
                <RefreshCw className="size-3.5 animate-spin" />
                정리 중…
              </>
            ) : profile ? (
              <>
                <RefreshCw className="size-3.5" />
                다시 정리
              </>
            ) : (
              <>
                <Wand2 className="size-3.5" />
                정리하기
              </>
            )}
          </Button>
        ) : null}
      </header>

      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
          {error}
        </p>
      ) : null}

      {busy ? (
        <div className="rounded-xl bg-card p-6 text-center ring-1 ring-foreground/10">
          <Sparkles className="mx-auto size-5 animate-pulse text-primary" />
          <p className="mt-3 text-sm font-medium">경험을 정리하고 있어요</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            자료가 많으면 20~30초 걸릴 수 있어요.
          </p>
        </div>
      ) : profile === undefined ? (
        <Skeleton className="h-40 w-full" />
      ) : noMaterials && !profile ? (
        <EmptyState />
      ) : !profile ? (
        <div className="rounded-xl border border-dashed px-6 py-10 text-center">
          <Wand2 className="mx-auto size-5 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">아직 정리본이 없어요</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            위 <span className="text-foreground">정리하기</span> 버튼을 누르면
            자료함을 바탕으로 만들어 드려요.
          </p>
        </div>
      ) : (
        <article className="rounded-xl bg-card p-6 ring-1 ring-foreground/10">
          <div className="mb-4 flex items-center justify-between border-b pb-3">
            <span className="text-[12px] text-muted-foreground">
              자료 {profile.source_count}개 기준 ·{" "}
              {new Date(profile.updated_at).toLocaleString("ko-KR")}
            </span>
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
            >
              {copied ? (
                <>
                  <Check className="size-3.5" /> 복사됨
                </>
              ) : (
                <>
                  <Copy className="size-3.5" /> 복사
                </>
              )}
            </button>
          </div>
          <Markdown>{profile.content}</Markdown>
        </article>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed px-6 py-10 text-center">
      <Wand2 className="mx-auto size-5 text-muted-foreground" />
      <p className="mt-3 text-sm font-medium">먼저 자료를 모아주세요</p>
      <p className="mt-1 text-[13px] text-muted-foreground">
        자료함에 경험이나 예전 자소서가 있어야 정리할 수 있어요.
      </p>
      <Link
        href="/materials"
        className={cn(buttonVariants({ size: "sm" }), "mt-4")}
      >
        자료함으로 가기
      </Link>
    </div>
  );
}
