"use client";

import { type FormEvent, useEffect, useState } from "react";
import { FileText, FolderInput, Lightbulb, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  createMaterial,
  deleteMaterial,
  fetchMaterials,
  type Material,
  type MaterialKind,
} from "@/lib/api";

const KIND_META: Record<MaterialKind, { label: string; icon: typeof FileText; hint: string }> = {
  experience: {
    label: "경험",
    icon: Lightbulb,
    hint: "프로젝트, 활동, 인턴, 수상, 직무 경험 — 형식 없이 떠오르는 대로.",
  },
  cover_letter: {
    label: "예전 자소서",
    icon: FileText,
    hint: "예전에 쓴 자소서를 통째로. 문항과 답변을 같이 붙여넣으면 더 좋아요.",
  },
};

export function Materials() {
  const [items, setItems] = useState<Material[] | null>(null);

  useEffect(() => {
    fetchMaterials().then(setItems);
  }, []);

  function onCreated(m: Material) {
    setItems((cur) => (cur ? [m, ...cur] : [m]));
  }

  async function onDelete(id: string) {
    const prev = items;
    setItems((cur) => cur?.filter((m) => m.id !== id) ?? null);
    try {
      await deleteMaterial(id);
    } catch {
      setItems(prev ?? null); // 롤백
    }
  }

  return (
    <div className="space-y-10 pt-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">자료함</h1>
        <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          경험과 예전 자소서를 형식 없이 모아두세요. 여기 쌓인 게 많을수록{" "}
          <span className="text-foreground">이력 정리</span>와{" "}
          <span className="text-foreground">자소서 작성</span>의 품질이 올라갑니다.
        </p>
      </header>

      <AddForm onCreated={onCreated} />

      <section className="space-y-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          모아둔 자료 {items ? `· ${items.length}` : ""}
        </h2>
        {items === null ? (
          <div className="space-y-2">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-muted/40 px-5 py-10 text-center">
            <FolderInput className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">아직 자료가 없어요</p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              위에 경험이나 예전 자소서를 하나 추가해 보세요.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((m) => (
              <MaterialRow key={m.id} material={m} onDelete={onDelete} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function AddForm({ onCreated }: { onCreated: (m: Material) => void }) {
  const [kind, setKind] = useState<MaterialKind>("experience");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = KIND_META[kind];

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createMaterial({
        kind,
        title: title.trim(),
        content: content.trim(),
      });
      onCreated(created);
      setTitle("");
      setContent("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex items-center gap-1.5">
        {(Object.keys(KIND_META) as MaterialKind[]).map((k) => {
          const KMeta = KIND_META[k];
          const active = kind === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              <KMeta.icon className="size-3.5" />
              {KMeta.label}
            </button>
          );
        })}
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        placeholder="제목 (선택) — 예: 동아리 앱 출시, OO 인턴"
        className="block w-full rounded-md border bg-transparent px-3 py-2 text-[14px] placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
        rows={5}
        maxLength={20000}
        placeholder={meta.hint}
        className="block w-full resize-y rounded-md border bg-transparent px-3 py-2.5 text-[14.5px] leading-relaxed placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] text-muted-foreground">
          {error ? <span className="text-destructive">{error}</span> : `${content.length} / 20000`}
        </span>
        <Button type="submit" size="sm" disabled={saving || !content.trim()}>
          {saving ? "저장 중…" : "자료함에 추가"}
        </Button>
      </div>
    </form>
  );
}

function MaterialRow({
  material,
  onDelete,
}: {
  material: Material;
  onDelete: (id: string) => void;
}) {
  const meta = KIND_META[material.kind] ?? KIND_META.experience;
  const [open, setOpen] = useState(false);
  const long = material.content.length > 180;

  return (
    <li className="group rounded-lg bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 font-medium text-foreground/80">
              <meta.icon className="size-3" />
              {meta.label}
            </span>
            {material.title ? (
              <span className="truncate font-medium text-foreground">
                {material.title}
              </span>
            ) : null}
          </div>
          <p
            className={cn(
              "mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-foreground/90",
              !open && long && "line-clamp-3",
            )}
          >
            {material.content}
          </p>
          {long ? (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="mt-1.5 text-[12px] text-muted-foreground hover:text-foreground"
            >
              {open ? "접기" : "더 보기"}
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onDelete(material.id)}
          aria-label="삭제"
          className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 transition hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </li>
  );
}
