"use client";

/**
 * 브라우저 측 API 헬퍼. 전부 같은 origin 의 /api/* 를 친다(앞단 nginx 가
 * 백엔드로 프록시). 모든 fetch 는 tracked() 로 감싸서, 5초 넘게 걸리면
 * 전역 WarmingBar 가 반응하게 한다(lib/warming).
 */

import { tracked } from "./warming";

export type MaterialKind = "experience" | "cover_letter";

export type Material = {
  id: string;
  kind: MaterialKind;
  title: string;
  content: string;
  created_at: string;
};

export type Profile = {
  content: string;
  source_count: number;
  updated_at: string;
};

export type Letter = {
  id: string;
  company: string;
  position: string;
  job_posting: string;
  question: string;
  answer: string;
  created_at: string;
};

async function readError(r: Response, fallback: string): Promise<string> {
  try {
    const j = await r.json();
    if (j?.detail) {
      return typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail);
    }
  } catch {
    /* non-JSON */
  }
  return `${fallback} (${r.status})`;
}

// ---- materials (자료함) -------------------------------------------------

export async function fetchMaterials(): Promise<Material[]> {
  return tracked(async () => {
    const r = await fetch("/api/materials", { credentials: "include" });
    if (!r.ok) return [];
    return r.json();
  });
}

export async function createMaterial(input: {
  kind: MaterialKind;
  title: string;
  content: string;
}): Promise<Material> {
  return tracked(async () => {
    const r = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    });
    if (!r.ok) throw new Error(await readError(r, "저장 실패"));
    return r.json();
  });
}

export async function deleteMaterial(id: string): Promise<void> {
  return tracked(async () => {
    const r = await fetch(`/api/materials/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!r.ok && r.status !== 204) throw new Error(await readError(r, "삭제 실패"));
  });
}

// ---- profile (이력 정리) ------------------------------------------------

export async function fetchProfile(): Promise<Profile | null> {
  return tracked(async () => {
    const r = await fetch("/api/profile", { credentials: "include" });
    if (!r.ok) return null;
    return r.json();
  });
}

export async function organizeProfile(): Promise<Profile> {
  return tracked(async () => {
    const r = await fetch("/api/profile/organize", {
      method: "POST",
      credentials: "include",
    });
    if (!r.ok) throw new Error(await readError(r, "정리 실패"));
    return r.json();
  });
}

// ---- letters (자소서 작성) ----------------------------------------------

export async function fetchLetters(): Promise<Letter[]> {
  return tracked(async () => {
    const r = await fetch("/api/letters", { credentials: "include" });
    if (!r.ok) return [];
    return r.json();
  });
}

export async function generateLetter(input: {
  company: string;
  position: string;
  job_posting: string;
  question: string;
}): Promise<Letter> {
  return tracked(async () => {
    const r = await fetch("/api/letters/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    });
    if (!r.ok) throw new Error(await readError(r, "생성 실패"));
    return r.json();
  });
}

export async function deleteLetter(id: string): Promise<void> {
  return tracked(async () => {
    const r = await fetch(`/api/letters/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!r.ok && r.status !== 204) throw new Error(await readError(r, "삭제 실패"));
  });
}
