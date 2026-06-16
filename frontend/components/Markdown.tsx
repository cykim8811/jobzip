"use client";

/**
 * 의존성 없는 초경량 마크다운 렌더러. Claude 가 내놓는 정리본/자소서가
 * 쓰는 부분집합(## / ### 헤더, - 불릿, **굵게**, --- 구분선, 빈 줄 문단)만
 * 처리한다. react-markdown 을 추가해 pnpm-lock 을 흔들 이유가 없어 직접 짠다.
 */

import { Fragment, type ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  // **굵게** 만 처리.
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {p.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function Markdown({ children }: { children: string }) {
  const lines = children.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  let para: string[] = [];

  const flushBullets = () => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="my-2 space-y-1.5 pl-1">
        {bullets.map((b, i) => (
          <li key={i} className="flex gap-2 text-[15px] leading-relaxed">
            <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/60" />
            <span>{renderInline(b)}</span>
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  const flushPara = () => {
    if (para.length === 0) return;
    blocks.push(
      <p key={`p-${blocks.length}`} className="my-2 text-[15px] leading-relaxed">
        {renderInline(para.join(" "))}
      </p>,
    );
    para = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^#{2,3}\s+/.test(line)) {
      flushBullets();
      flushPara();
      const level = line.startsWith("### ") ? 3 : 2;
      const text = line.replace(/^#{2,3}\s+/, "");
      blocks.push(
        level === 2 ? (
          <h2
            key={`h-${blocks.length}`}
            className="mt-6 mb-1 text-[15px] font-semibold tracking-tight text-foreground first:mt-0"
          >
            {renderInline(text)}
          </h2>
        ) : (
          <h3
            key={`h-${blocks.length}`}
            className="mt-4 mb-1 text-[13.5px] font-semibold text-foreground/90"
          >
            {renderInline(text)}
          </h3>
        ),
      );
    } else if (/^[-*]\s+/.test(line)) {
      flushPara();
      bullets.push(line.replace(/^[-*]\s+/, ""));
    } else if (/^-{3,}$/.test(line.trim())) {
      flushBullets();
      flushPara();
      blocks.push(
        <hr key={`hr-${blocks.length}`} className="my-5 border-border" />,
      );
    } else if (line.trim() === "") {
      flushBullets();
      flushPara();
    } else {
      para.push(line.trim());
    }
  }
  flushBullets();
  flushPara();

  return <div>{blocks}</div>;
}
