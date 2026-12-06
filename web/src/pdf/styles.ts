export type TemplateId = "classic" | "modern" | "executive" | "bold" | "fresh" | "compact";
export type HeadingKind = "rule" | "short" | "bar" | "pill";

export type TemplateStyle = {
  id: TemplateId;
  fontSize: number;
  nameSize: number;
  headingSize: number;
  lineHeight: number;
  margins: [number, number, number, number];
  align: "left" | "center";
  nameColor: string;
  headingColor: string;
  accent: string;
  muted: string;
  text: string;
  heading: HeadingKind;
  banner: { fill: string; text: string; soft: string } | null;
  icons: boolean;
  headline: boolean;
  companyAccent: boolean;
  headerRule: boolean;
  sectionGap: number;
  entryGap: number;
};

export const CLASSIC: TemplateStyle = {
  id: "classic", fontSize: 10.5, nameSize: 20, headingSize: 11, lineHeight: 1.15,
  margins: [50, 45, 50, 45], align: "center",
  nameColor: "#000000", headingColor: "#000000", accent: "#000000", muted: "#4B4B4B", text: "#111111",
  heading: "rule", banner: null, icons: false, headline: false, companyAccent: false, headerRule: false,
  sectionGap: 10, entryGap: 5,
};

export const MODERN: TemplateStyle = {
  id: "modern", fontSize: 10.5, nameSize: 25, headingSize: 11, lineHeight: 1.2,
  margins: [48, 44, 48, 44], align: "left",
  nameColor: "#1E3A8A", headingColor: "#1E3A8A", accent: "#2563EB", muted: "#6B7280", text: "#1F2937",
  heading: "short", banner: null, icons: true, headline: true, companyAccent: true, headerRule: false,
  sectionGap: 14, entryGap: 7,
};

export const EXECUTIVE: TemplateStyle = {
  id: "executive", fontSize: 10.5, nameSize: 26, headingSize: 11, lineHeight: 1.2,
  margins: [48, 40, 48, 44], align: "left",
  nameColor: "#1F2A44", headingColor: "#1F2A44", accent: "#1F2A44", muted: "#5B6472", text: "#222222",
  heading: "rule", banner: { fill: "#1F2A44", text: "#FFFFFF", soft: "#C7D2E4" },
  icons: true, headline: true, companyAccent: false, headerRule: false,
  sectionGap: 13, entryGap: 6,
};

export const BOLD: TemplateStyle = {
  id: "bold", fontSize: 10.5, nameSize: 30, headingSize: 11, lineHeight: 1.2,
  margins: [48, 44, 48, 44], align: "left",
  nameColor: "#111111", headingColor: "#111111", accent: "#C2410C", muted: "#6B6B6B", text: "#222222",
  heading: "bar", banner: null, icons: true, headline: true, companyAccent: true, headerRule: true,
  sectionGap: 14, entryGap: 7,
};

export const FRESH: TemplateStyle = {
  id: "fresh", fontSize: 10.5, nameSize: 26, headingSize: 10.5, lineHeight: 1.2,
  margins: [48, 44, 48, 44], align: "center",
  nameColor: "#0F766E", headingColor: "#0F766E", accent: "#0F766E", muted: "#4B5563", text: "#1F2937",
  heading: "pill", banner: null, icons: true, headline: true, companyAccent: true, headerRule: false,
  sectionGap: 13, entryGap: 6,
};

export const COMPACT: TemplateStyle = {
  id: "compact", fontSize: 9.5, nameSize: 17, headingSize: 10, lineHeight: 1.1,
  margins: [36, 32, 36, 32], align: "left",
  nameColor: "#111111", headingColor: "#111111", accent: "#374151", muted: "#4B5563", text: "#1F2937",
  heading: "rule", banner: null, icons: false, headline: false, companyAccent: false, headerRule: false,
  sectionGap: 7, entryGap: 3,
};

export const TEMPLATES: TemplateStyle[] = [CLASSIC, MODERN, EXECUTIVE, BOLD, FRESH, COMPACT];

export function templateById(id: string): TemplateStyle {
  return TEMPLATES.find((t) => t.id === id) ?? CLASSIC;
}