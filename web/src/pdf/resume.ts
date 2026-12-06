import { RESUME_TEXT, contactLine, educationLine, skillLines, type ResumeDoc } from "@jobsmith/shared";
import { rangeLabel } from "../dates";
import type { TemplateStyle } from "./styles";

type Node = Record<string, unknown>;
type IconKind = "mail" | "phone" | "pin" | "link";
type Item = { kind: IconKind; text: string; link?: string };

export const A4_WIDTH = 595.28;

const ICONS: Record<IconKind, string> = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
};

function icon(kind: IconKind, color: string): Node {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[kind]}</svg>`;
  return { svg, fit: [9, 9], width: 13, margin: [0, 1.5, 0, 0] };
}

const shortUrl = (u: string) =>
  u.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");

function contactItems(r: ResumeDoc): Item[] {
  return [
    { kind: "mail", text: r.basics.email, link: `mailto:${r.basics.email}` },
    ...(r.basics.phone ? [{ kind: "phone" as const, text: r.basics.phone }] : []),
    ...(r.basics.location ? [{ kind: "pin" as const, text: r.basics.location }] : []),
    ...r.links.map((l) => ({ kind: "link" as const, text: shortUrl(l.url), link: l.url })),
  ];
}

function packRows(items: Item[], maxWidth: number, fontSize: number): Item[][] {
  const rows: Item[][] = [];
  let row: Item[] = [];
  let used = 0;
  for (const item of items) {
    const w = 13 + item.text.length * fontSize * 0.56 + 12;
    if (row.length > 0 && used + w > maxWidth) {
      rows.push(row);
      row = [];
      used = 0;
    }
    row.push(item);
    used += w;
  }
  if (row.length > 0) rows.push(row);
  return rows;
}

function iconRow(
  row: Item[],
  iconColor: string,
  textColor: string,
  center: boolean,
  fontSize: number
): Node {
  const cells: Node[] = row.flatMap((item) => [
    icon(item.kind, iconColor),
    {
      text: item.text,
      width: "auto",
      color: textColor,
      fontSize,
      margin: [0, 0, 12, 0],
      ...(item.link ? { link: item.link } : {}),
    },
  ]);
  const filler: Node = { text: "", width: "*" };
  return { columns: center ? [filler, ...cells, filler] : cells, columnGap: 0, margin: [0, 2, 0, 0] };
}

export function linkParts(links: ResumeDoc["links"]): Node[] {
  return links.flatMap((l, i) => [
    ...(i > 0 ? [{ text: " | " }] : []),
    { text: `${l.label}: ` },
    { text: l.url, link: l.url },
  ]);
}

export function buildHeader(r: ResumeDoc, s: TemplateStyle, width: number): Node[] {
  const center = s.align === "center";
  const band = s.banner;
  const nameColor = band ? band.text : s.nameColor;
  const textColor = band ? band.soft : s.text;
  const iconColor = band ? band.soft : s.accent;

  const headline = s.headline ? r.experience[0]?.title : undefined;
  const top: Node[] = [
    { text: r.basics.name, fontSize: s.nameSize, bold: true, color: nameColor, alignment: s.align },
    ...(headline
      ? [
          {
            text: headline,
            fontSize: s.fontSize + 2,
            color: band ? band.soft : s.accent,
            alignment: s.align,
            margin: [0, 1, 0, 0],
          },
        ]
      : []),
  ];

  let contact: Node[];
  if (s.icons) {
    contact = packRows(contactItems(r), width, s.fontSize).map((row) =>
      iconRow(row, iconColor, textColor, center, s.fontSize)
    );
  } else {
    const links = linkParts(r.links);
    contact = [
      { text: contactLine(r.basics), alignment: s.align, margin: [0, 3, 0, 0] },
      ...(links.length > 0 ? [{ text: links, alignment: s.align, margin: [0, 1, 0, 0] }] : []),
    ];
  }

  const block: Node = { stack: [...top, { stack: contact, margin: [0, 5, 0, 0] }] };

  if (band) {
    return [
      {
        table: { widths: ["*"], body: [[block]] },
        layout: {
          hLineWidth: () => 0,
          vLineWidth: () => 0,
          paddingLeft: () => s.margins[0],
          paddingRight: () => s.margins[2],
          paddingTop: () => s.margins[1],
          paddingBottom: () => 16,
          fillColor: () => band.fill,
        },
        margin: [-s.margins[0], -s.margins[1], -s.margins[2], 4],
      },
    ];
  }

  const out: Node[] = [block];
  if (s.headerRule) {
    out.push({
      canvas: [{ type: "line", x1: 0, y1: 0, x2: width, y2: 0, lineWidth: 2.5, lineColor: s.accent }],
      margin: [0, 9, 0, 0],
    });
  }
  return out;
}

function heading(title: string, lang: string, s: TemplateStyle, width: number): Node {
  const label = title.toLocaleUpperCase(lang);
  const gap = s.sectionGap;
  const text = { text: label, bold: true, fontSize: s.headingSize, color: s.headingColor };

  if (s.heading === "short") {
    return {
      stack: [
        { ...text, characterSpacing: 0.4, margin: [0, gap, 0, 3] },
        {
          canvas: [{ type: "line", x1: 0, y1: 0, x2: 28, y2: 0, lineWidth: 2.2, lineColor: s.accent }],
          margin: [0, 0, 0, 5],
        },
      ],
    };
  }
  if (s.heading === "bar") {
    return {
      columns: [
        {
          canvas: [{ type: "rect", x: 0, y: -1, w: 3.5, h: s.headingSize + 2, color: s.accent }],
          width: 9,
        },
        { ...text, characterSpacing: 0.5, width: "*" },
      ],
      margin: [0, gap, 0, 5],
    };
  }
  if (s.heading === "pill") {
    return {
      table: { widths: ["*"], body: [[{ ...text, color: "#FFFFFF", characterSpacing: 0.7 }]] },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingLeft: () => 8,
        paddingRight: () => 8,
        paddingTop: () => 3,
        paddingBottom: () => 3,
        fillColor: () => s.accent,
      },
      margin: [0, gap, 0, 5],
    };
  }
  return {
    stack: [
      { ...text, margin: [0, gap, 0, 2] },
      {
        canvas: [{ type: "line", x1: 0, y1: 0, x2: width, y2: 0, lineWidth: 0.6, lineColor: s.accent }],
        margin: [0, 0, 0, 4],
      },
    ],
  };
}

export function buildResumeDoc(r: ResumeDoc, s: TemplateStyle): object {
  const width = A4_WIDTH - s.margins[0] - s.margins[2];
  const L = RESUME_TEXT[r.language];

  const section = (title: string, entries: Node[]): Node[] => {
    if (entries.length === 0) return [];
    const [first, ...rest] = entries;
    return [{ stack: [heading(title, r.language, s, width), first], unbreakable: true }, ...rest];
  };

  const bullets = (list: string[]): Node[] =>
    list.length > 0 ? [{ ul: [...list], margin: [0, 2, 0, 0], markerColor: s.accent }] : [];

  const summary: Node[] = r.summary ? [{ text: r.summary }] : [];

  const experience: Node[] = r.experience.map((e) => ({
    stack: [
      {
        text: s.companyAccent
          ? [{ text: e.title, bold: true }, { text: `, ${e.company}`, bold: true, color: s.accent }]
          : [{ text: `${e.title}, ${e.company}`, bold: true }],
        margin: [0, s.entryGap, 0, 0],
      },
      { text: rangeLabel(e.start, e.end, e.current, r.language, L.present), color: s.muted },
      ...bullets(e.bullets),
    ],
    unbreakable: true,
  }));

  const projects: Node[] = r.projects.map((p) => ({
    stack: [
      {
        text: [
          { text: p.name, bold: true },
          ...(p.url ? [{ text: " (" }, { text: p.url, link: p.url }, { text: ")" }] : []),
        ],
        margin: [0, s.entryGap, 0, 0],
      },
      ...bullets(p.bullets),
    ],
    unbreakable: true,
  }));

  const education: Node[] = r.education.map((e) => ({
    text: educationLine(e),
    margin: [0, 2, 0, 0],
  }));

  const skills: Node[] = skillLines(r).map((line) => {
    const cut = line.indexOf(": ");
    return {
      text: [
        { text: line.slice(0, cut + 2), bold: true, color: s.headingColor },
        { text: line.slice(cut + 2) },
      ],
      margin: [0, 1, 0, 0],
    };
  });

  return {
    info: { title: `${r.basics.name} - Resume`, author: r.basics.name },
    pageSize: "A4",
    pageMargins: s.margins,
    defaultStyle: { font: "Roboto", fontSize: s.fontSize, lineHeight: s.lineHeight, color: s.text },
    content: [
      ...buildHeader(r, s, width),
      ...section(L.summary, summary),
      ...section(L.experience, experience),
      ...section(L.projects, projects),
      ...section(L.education, education),
      ...section(L.skills, skills),
    ],
  };
}