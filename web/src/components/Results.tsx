import { useTranslation } from "react-i18next";
import {
  educationLine,
  projectCopy,
  RESUME_TEXT,
  type GenerateResponse,
  type ProfileDraft,
  type QaItem,
} from "@jobsmith/shared";
import type { Analysis } from "../api";
import { rangeLabel } from "../dates";
import type { JobInfo } from "../pdf/download";
import type { TemplateId } from "../pdf/styles";
import Accordion from "./Accordion";
import CopyChip from "./CopyChip";
import CopyIconButton from "./CopyIconButton";
import DownloadPanel from "./DownloadPanel";
import QuestionHelper from "./QuestionHelper";

type Props = {
  result: GenerateResponse;
  busy: boolean;
  error: string | null;
  onEdit: () => void;
  onRegenerate: () => void;
  onRestart: () => void;
  job: JobInfo;
  template: TemplateId;
  analysis: Analysis;
  draft: ProfileDraft;
  qa: QaItem[];
  onQa: (items: QaItem[]) => void;
};

const row = "flex items-start justify-between gap-3 rounded-lg bg-surface p-3 ring-1 ring-line";

export default function Results({
  result,
  busy,
  error,
  onEdit,
  onRegenerate,
  onRestart,
  job,
  template,
  analysis,
  draft,
  qa,
  onQa,
}: Props) {
    const { t } = useTranslation("results");
  const r = result.resume;

  const dates = (e: { start: string; end: string; current: boolean }) =>
    rangeLabel(e.start, e.end, e.current, r.language, RESUME_TEXT[r.language].present);

  const experienceText = (e: (typeof r.experience)[number]) =>
    [`${e.title}, ${e.company}`, dates(e), ...e.bullets.map((b) => `- ${b}`)].join("\n");

  return (
    <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-lg sm:p-6">
      <h2 className="text-2xl font-semibold text-ink">{t("title")}</h2>

      <div className="mt-3 rounded-lg bg-warn/10 p-3 text-sm text-warn-text">{t("review")}</div>

      <DownloadPanel result={result} job={job} template={template} />

      <div className="mt-6">
        <p className="font-display text-2xl font-semibold tracking-tight text-ink">
          {r.basics.name}
        </p>
        <p className="mb-2 mt-1 text-xs uppercase tracking-wide text-muted">{t("tapToCopy")}</p>
        <div className="flex flex-wrap gap-2">
          <CopyChip label={t("details.email")} value={r.basics.email} />
          {r.basics.phone && <CopyChip label={t("details.phone")} value={r.basics.phone} />}
          {r.basics.location && (
            <CopyChip label={t("details.location")} value={r.basics.location} />
          )}
          {r.links.map((l) => (
            <CopyChip
              key={l.label}
              label={t("details.link", { name: l.label })}
              value={l.url}
              display={`${l.label}: ${l.url}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {r.experience.length > 0 && (
          <Accordion title={t("sections.experience")} count={r.experience.length}>
            {r.experience.map((e, i) => (
              <div key={i} className={row}>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{e.title}</p>
                  <p className="truncate text-sm text-soft">{e.company}</p>
                  <p className="text-xs text-muted">{dates(e)}</p>
                </div>
                <CopyIconButton what={t("copy.what.experience")} text={experienceText(e)} />
              </div>
            ))}
          </Accordion>
        )}

        {r.projects.length > 0 && (
          <Accordion title={t("sections.projects")} count={r.projects.length}>
            {r.projects.map((p, i) => (
              <div key={i} className={row}>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{p.name}</p>
                  {p.url && <p className="truncate text-sm text-soft">{p.url}</p>}
                </div>
                <CopyIconButton what={t("copy.what.project")} text={projectCopy(p)} />
              </div>
            ))}
          </Accordion>
        )}

        {r.education.length > 0 && (
          <Accordion title={t("sections.education")} count={r.education.length}>
            {r.education.map((e, i) => (
              <div key={i} className={row}>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{e.degree || e.school}</p>
                  <p className="truncate text-sm text-soft">
                    {[e.degree ? e.school : "", e.year].filter(Boolean).join(" | ")}
                  </p>
                </div>
                <CopyIconButton what={t("copy.what.education")} text={educationLine(e)} />
              </div>
            ))}
          </Accordion>
        )}
      </div>

        <QuestionHelper
        analysis={analysis}
        draft={draft}
        items={qa}
        onChange={onQa}
        language={r.language}
      />

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onRegenerate}
          disabled={busy}
          className="rounded-lg bg-sunken px-4 py-2.5 text-sm text-ink disabled:opacity-50"
        >
          {busy ? t("actions.againBusy") : t("actions.again")}
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg bg-sunken px-4 py-2.5 text-sm text-ink"
        >
          {t("actions.edit")}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-warn-text">{error}</p>}

      <button
        type="button"
        onClick={onRestart}
        className="mt-3 text-sm text-ember-text underline"
      >
        {t("actions.another")}
      </button>
    </div>
  );
}