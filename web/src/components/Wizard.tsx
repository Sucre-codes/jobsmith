import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  emptyProfile,
  prefillFromAnalysis,
  defaultResumeLang,
  type FieldKey,
  type GenerateResponse,
  type ProfileDraft,
  type QaItem,
  type ResumeLang
} from "@jobsmith/shared";
import type { Analysis } from "../api";
import { saveApplication } from "../application";
import { buildRequest, describeGenerateError, generate } from "../generate";
import { downloadAll } from "../pdf/download";
import { getTemplateId, setTemplateId } from "../pdf/preference";
import type { TemplateId } from "../pdf/styles";
import { saveProfile, touchProfile, type SavedProfile } from "../saved";
import { saveSession } from "../storage";
import { useToast } from "../toast";
import { validateBasics, validateFields } from "../validate";
import FieldRenderer from "./FieldRenderer";
import Results from "./Results";
import SavedProfilePicker from "./SavedProfilePicker";
import TemplatePicker from "./TemplatePicker";
import TextField from "./TextField";
import ResumeLanguagePicker from "./ResumeLanguagePicker";

type Props = {
  analysis: Analysis;
  initialDraft?: ProfileDraft;
  initialStep?: number;
  initialResult?: GenerateResponse | null;
  initialQa?: QaItem[];
  onRestart: () => void;
  onFinish: () => void;
};

type StepId = "basics" | "background" | "skills" | "links" | "review";
type Step = { id: StepId; keys: FieldKey[] };

const PAGES: { id: StepId; keys: FieldKey[] }[] = [
  { id: "background", keys: ["experience", "education", "projects"] },
  { id: "skills", keys: ["skills", "tools", "certifications", "spokenLanguages"] },
  { id: "links", keys: ["github", "portfolio", "linkedin", "behance"] },
];

export default function Wizard({
  analysis,
  initialDraft,
  initialStep,
  initialResult,
  initialQa,
  onRestart,
  onFinish,
}: Props) {
  const { t } = useTranslation("form");
  const toast = useToast();

  const steps = useMemo<Step[]>(() => {
    const present = new Set<FieldKey>(analysis.fields.map((f) => f.key));
    const pages = PAGES.map((p) => ({ id: p.id, keys: p.keys.filter((k) => present.has(k)) })).filter(
      (p) => p.keys.length > 0
    );
    return [{ id: "basics", keys: [] }, ...pages, { id: "review", keys: [] }];
  }, [analysis]);

  const [draft, setDraft] = useState<ProfileDraft>(
    () => initialDraft ?? prefillFromAnalysis(emptyProfile(), analysis.fields)
  );
  const [stepIndex, setStepIndex] = useState(() =>
    Math.min(Math.max(initialStep ?? 0, 0), steps.length - 1)
  );
  const [error, setError] = useState<string | null>(null);
  const [usedName, setUsedName] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState<GenerateResponse | null>(initialResult ?? null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [qa, setQa] = useState<QaItem[]>(() => initialQa ?? []);
  const [template, setTemplate] = useState<TemplateId>(() => getTemplateId());
  const [language, setLanguage] = useState<ResumeLang>(
    () => initialResult?.resume.language ?? defaultResumeLang(analysis.language)
  );

  useEffect(() => {
    saveSession({ analysis, draft, step: stepIndex, result, qa });
  }, [analysis, draft, stepIndex, result, qa]);

  useEffect(() => {
    if (result) saveApplication({ analysis, draft, result, qa });
  }, [analysis, draft, result, qa]);

  const job = { title: analysis.title, company: analysis.company ?? "" };

  function onTemplate(id: TemplateId) {
    setTemplate(id);
    setTemplateId(id);
  }

  async function generateNow(auto: boolean) {
    setGenError(null);
    const built = buildRequest(analysis, draft,language);
    if (!built.ok) {
      setGenError(built.message);
      return;
    }
    setGenerating(true);
    const outcome = await generate(built.request);
    setGenerating(false);

    if (!outcome.ok) {
      setGenError(describeGenerateError(outcome.error, outcome.retryAfter));
      return;
    }

    setResult(outcome.result);
    window.scrollTo({ top: 0 });

    if (!auto) return;
    try {
      await downloadAll(outcome.result, job, template);
      toast.success(t("wizard.downloading"));
    } catch {
      toast.error(t("wizard.downloadFailed"));
    }
  }

  if (result) {
    return (
      <Results
        result={result}
        busy={generating}
        error={genError}
        job={job}
        template={template}
        analysis={analysis}
        draft={draft}
        qa={qa}
        onQa={setQa}
        onEdit={() => {
          setResult(null);
          setGenError(null);
        }}
        onRegenerate={() => generateNow(false)}
        onRestart={onFinish}
      />
    );
  }

  const step = steps[stepIndex];
  const total = steps.length + 1;
  const current = stepIndex + 2;
  const pageFields = analysis.fields.filter((f) => step.keys.includes(f.key));

  function setField<K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function setBasics(patch: Partial<ProfileDraft["basics"]>) {
    setField("basics", { ...draft.basics, ...patch });
  }

  function applySaved(p: SavedProfile) {
    touchProfile(p.id);
    setDraft(prefillFromAnalysis(p.draft, analysis.fields));
    setUsedName(p.draft.basics.name || p.draft.basics.email);
    setError(null);
  }

  function clearForm() {
    setDraft(prefillFromAnalysis(emptyProfile(), analysis.fields));
    setUsedName(null);
  }

  function saveDetails() {
    saveProfile(draft);
    setSaved(true);
  }

  function go(to: number) {
    setError(null);
    setStepIndex(to);
    window.scrollTo({ top: 0 });
  }

  function next() {
    const problem =
      step.id === "basics" ? validateBasics(draft) : validateFields(pageFields, draft);
    if (problem) {
      setError(problem);
      return;
    }
    go(stepIndex + 1);
  }

  const showPicker = usedName === null && draft.basics.name === "" && draft.basics.email === "";

  return (
    <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-lg sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">{t("wizard.applyingFor")}</p>
          <p className="font-semibold text-ink">
            {analysis.title}
            {analysis.company ? ` · ${analysis.company}` : ""}
          </p>
        </div>
        <button onClick={onRestart} className="shrink-0 text-sm text-ember-text underline">
          {t("wizard.changeJob")}
        </button>
      </div>

      <p className="text-sm text-muted">
        {t("wizard.step", { current, total, title: t(`wizard.steps.${step.id}`) })}
      </p>
      <div className="mb-5 mt-2 h-1.5 w-full rounded-full bg-sunken">
        <div
          className="h-1.5 rounded-full bg-ember transition-all"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>

      <div className="flex flex-col gap-5">
        {step.id === "basics" && (
          <>
            {usedName ? (
              <div className="rounded-lg bg-ok/10 p-3 text-sm text-ok-text">
                <p>{t("wizard.usedSaved", { name: usedName })}</p>
                <button type="button" onClick={clearForm} className="mt-1 underline">
                  {t("wizard.clearForm")}
                </button>
              </div>
            ) : (
              showPicker && <SavedProfilePicker onUse={applySaved} />
            )}
            <TextField
              label={t("wizard.name")}
              required
              value={draft.basics.name}
              maxLength={100}
              onChange={(v) => setBasics({ name: v })}
            />
            <TextField
              label={t("wizard.email")}
              required
              type="email"
              value={draft.basics.email}
              maxLength={200}
              onChange={(v) => setBasics({ email: v })}
            />
            <TextField
              label={t("wizard.phone")}
              type="tel"
              value={draft.basics.phone}
              onChange={(v) => setBasics({ phone: v })}
            />
            <TextField
              label={t("wizard.location")}
              value={draft.basics.location}
              placeholder={t("wizard.locationPlaceholder")}
              onChange={(v) => setBasics({ location: v })}
            />
          </>
        )}

        {pageFields.map((f) => (
          <FieldRenderer
            key={f.key}
            field={f}
            draft={draft}
            yearsRequired={analysis.yearsRequired}
            onSet={setField}
          />
        ))}

        {step.id === "review" && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-soft">{t("wizard.reviewIntro")}</p>
              <ResumeLanguagePicker
              value={language}
              detected={analysis.language}
              onChange={setLanguage}
            />

            <TemplatePicker value={template} onChange={onTemplate} />
            <button
              type="button"
              onClick={saveDetails}
              className="rounded-xl bg-sunken px-4 py-2.5 text-sm text-ink"
            >
              {t("wizard.saveDetails")}
            </button>
            {saved && <p className="text-sm text-ok-text">{t("wizard.savedNote")}</p>}

            <button
              type="button"
              onClick={() => generateNow(true)}
              disabled={generating}
              className="rounded-xl bg-ember py-3 font-semibold text-white disabled:opacity-60"
            >
              {generating ? t("wizard.generating") : t("wizard.generate")}
            </button>
            {genError && <p className="text-sm text-warn-text">{genError}</p>}
          </div>
        )}
      </div>

      {error && <p className="mt-4 text-sm text-warn-text">{error}</p>}

      <div className="mt-6 flex gap-3">
        {stepIndex > 0 && (
          <button
            onClick={() => go(stepIndex - 1)}
            className="rounded-xl bg-sunken px-4 py-2.5 text-ink"
          >
            {t("wizard.back")}
          </button>
        )}
        {stepIndex < steps.length - 1 && (
          <button
            onClick={next}
            className="flex-1 rounded-xl bg-ember py-2.5 font-semibold text-white"
          >
            {t("wizard.next")}
          </button>
        )}
      </div>
    </div>
  );
}