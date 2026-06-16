"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { Check, Copy, FileText, PenLine, Sparkles, Trash2 } from "lucide-react";

import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  deleteLetter,
  fetchLetters,
  fetchProfile,
  generateLetter,
  type Letter,
} from "@/lib/api";

export function Write() {
  const [letters, setLetters] = useState<Letter[] | null>(null);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Letter | null>(null);

  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [posting, setPosting] = useState("");
  const [question, setQuestion] = useState("");

  useEffect(() => {
    fetchLetters().then(setLetters);
    fetchProfile().then((p) => setHasProfile(!!p));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const letter = await generateLetter({
        company: company.trim(),
        position: position.trim(),
        job_posting: posting.trim(),
        question: question.trim(),
      });
      setResult(letter);
      setLetters((cur) => (cur ? [letter, ...cur] : [letter]));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    const prev = letters;
    setLetters((cur) => cur?.filter((l) => l.id !== id) ?? null);
    if (result?.id === id) setResult(null);
    try {
      await deleteLetter(id);
    } catch {
      setLetters(prev ?? null);
    }
  }

  return (
    <div className="space-y-10 pt-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          자소서 쓰기
        </h1>
        <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          채용공고와 문항을 붙여넣으면, 그 기관이 원하는 인재상을 분석해서{" "}
          <span className="text-foreground">내 경력 정리본</span> 기반으로 맞춤
          초안을 써드려요.
        </p>
      </header>

      {hasProfile === false ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed bg-muted/40 px-4 py-3">
          <p className="text-[13.5px] text-muted-foreground">
            아직 <span className="text-foreground">이력 정리</span>가 없어요. 먼저
            정리하면 훨씬 내 경험에 맞는 자소서가 나와요.
          </p>
          <Link
            href="/resume"
            className="text-[13px] font-medium text-primary hover:underline"
          >
            이력 정리하러 가기 →
          </Link>
        </div>
      ) : null}

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            maxLength={200}
            placeholder="회사·기관명 (선택)"
            className="rounded-md border bg-transparent px-3 py-2 text-[14px] placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none"
          />
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            maxLength={200}
            placeholder="직무·포지션 (선택)"
            className="rounded-md border bg-transparent px-3 py-2 text-[14px] placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[12px] font-medium text-muted-foreground">
            채용공고 붙여넣기 <span className="font-normal">(인재상·자격요건·우대사항을 그대로)</span>
          </label>
          <textarea
            value={posting}
            onChange={(e) => setPosting(e.target.value)}
            rows={5}
            maxLength={20000}
            placeholder="공고 전문을 그대로 붙여넣으세요. 비워두면 일반적인 모범 답안 기준으로 써요."
            className="mt-1 block w-full resize-y rounded-md border bg-transparent px-3 py-2.5 text-[14px] leading-relaxed placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[12px] font-medium text-muted-foreground">
            자소서 문항 <span className="text-destructive">*</span>
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
            rows={3}
            maxLength={2000}
            placeholder="예: 지원 동기와 입사 후 포부를 작성해 주세요. (1000자 이내)"
            className="mt-1 block w-full resize-y rounded-md border bg-transparent px-3 py-2.5 text-[14px] leading-relaxed placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] text-muted-foreground">
            {error ? <span className="text-destructive">{error}</span> : null}
          </span>
          <Button type="submit" disabled={busy || !question.trim()}>
            {busy ? (
              <>
                <Sparkles className="size-4 animate-pulse" /> 작성 중…
              </>
            ) : (
              <>
                <PenLine className="size-4" /> 자소서 생성
              </>
            )}
          </Button>
        </div>
      </form>

      {busy ? (
        <div className="rounded-xl bg-card p-6 text-center ring-1 ring-foreground/10">
          <Sparkles className="mx-auto size-5 animate-pulse text-primary" />
          <p className="mt-3 text-sm font-medium">공고를 분석해 자소서를 쓰고 있어요</p>
          <p className="mt-1 text-[13px] text-muted-foreground">보통 15~30초 걸려요.</p>
        </div>
      ) : result ? (
        <LetterCard letter={result} highlight onDelete={onDelete} />
      ) : null}

      <section className="space-y-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          작성 기록 {letters ? `· ${letters.length}` : ""}
        </h2>
        {letters === null ? (
          <Skeleton className="h-24 w-full" />
        ) : letters.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-muted/40 px-5 py-8 text-center">
            <FileText className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">아직 작성한 자소서가 없어요</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {letters
              .filter((l) => l.id !== result?.id)
              .map((l) => (
                <LetterCard key={l.id} letter={l} onDelete={onDelete} collapsed />
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function LetterCard({
  letter,
  highlight,
  collapsed,
  onDelete,
}: {
  letter: Letter;
  highlight?: boolean;
  collapsed?: boolean;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(!collapsed);
  const [copied, setCopied] = useState(false);

  // 답변 본문과 코칭 메모(`---` 뒤) 분리.
  const [body, ...rest] = letter.answer.split(/\n-{3,}\n/);
  const note = rest.join("\n---\n").trim();

  async function onCopy() {
    await navigator.clipboard.writeText(body.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const heading =
    [letter.company, letter.position].filter(Boolean).join(" · ") || "자소서";

  return (
    <li
      className={cn(
        "rounded-xl bg-card p-5 ring-1 ring-foreground/10",
        highlight && "ring-2 ring-primary/40",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="min-w-0 text-left"
        >
          <p className="truncate text-[14px] font-semibold tracking-tight">
            {heading}
          </p>
          <p className="mt-0.5 line-clamp-1 text-[12.5px] text-muted-foreground">
            {letter.question}
          </p>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onCopy}
            aria-label="본문 복사"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => onDelete(letter.id)}
            aria-label="삭제"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {open ? (
        <div className="mt-4 border-t pt-4">
          <div className="whitespace-pre-wrap text-[15px] leading-[1.75] text-foreground/90">
            {body.trim()}
          </div>
          {note ? (
            <div className="mt-4 rounded-lg bg-muted/60 px-4 py-3">
              <Markdown>{note}</Markdown>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
