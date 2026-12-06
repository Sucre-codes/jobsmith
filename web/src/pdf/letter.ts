import type { ResumeDoc } from "@jobsmith/shared";
import { A4_WIDTH, buildHeader } from "./resume";
import type { TemplateStyle } from "./styles";

export function letterText(letter: string): string {
  return letter.replace(/\r\n/g, "\n").trim() + "\n";
}

export function letterBlob(letter: string): Blob {
  return new Blob([letterText(letter)], { type: "text/plain;charset=utf-8" });
}

export function buildLetterDoc(
  letter: string,
  r: ResumeDoc,
  s: TemplateStyle,
  date: Date = new Date()
): object {
  const margins = s.margins.map((m) => Math.max(m, 56)) as [number, number, number, number];
  const ls: TemplateStyle = { ...s, margins };
  const width = A4_WIDTH - margins[0] - margins[2];
  const paragraphs = letter
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const dateText = date.toLocaleDateString(r.language, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return {
    info: { title: `${r.basics.name} - Cover Letter`, author: r.basics.name },
    pageSize: "A4",
    pageMargins: margins,
    defaultStyle: {
      font: "Roboto",
      fontSize: Math.max(s.fontSize, 10.5),
      lineHeight: 1.25,
      color: s.text,
    },
    content: [
      ...buildHeader(r, ls, width),
      ...(!s.banner && !s.headerRule
        ? [
            {
              canvas: [{ type: "line", x1: 0, y1: 0, x2: width, y2: 0, lineWidth: 0.6, lineColor: s.accent }],
              margin: [0, 8, 0, 0],
            },
          ]
        : []),
      { text: dateText, margin: [0, 18, 0, 14] },
      ...paragraphs.map((p) => ({ text: p, margin: [0, 0, 0, 10] })),
    ],
  };
}