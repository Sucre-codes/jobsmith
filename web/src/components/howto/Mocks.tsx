import type { ReactNode } from "react";
import { Check, ChevronDown, Copy, Download, Menu, MousePointerClick } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Flag } from "../../flags";
import Logo from "../Logo";

export type Device = "laptop" | "phone";
export type StepId = "paste" | "details" | "style" | "download" | "copy";
export const STEPS: StepId[] = ["paste", "details", "style", "download", "copy"];

function Line({ w = "100%", soft = false }: { w?: string; soft?: boolean }) {
  return (
    <span
      className={`block h-1.5 rounded-full ${soft ? "bg-line" : "bg-line-strong"}`}
      style={{ width: w }}
    />
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-line bg-surface p-2.5">{children}</div>;
}

function Btn({ children, hot }: { children: ReactNode; hot?: boolean }) {
  return (
    <div
      className={`relative rounded-md bg-ember px-2 py-1.5 text-center text-[9px] font-semibold text-white ${
        hot ? "animate-pulse ring-2 ring-ember/50 ring-offset-1 ring-offset-surface" : ""
      }`}
    >
      {children}
      {hot && (
        <MousePointerClick
          aria-hidden="true"
          className="absolute -bottom-3 end-3 h-3.5 w-3.5 text-ink"
        />
      )}
    </div>
  );
}

function Field({ label }: { label: string }) {
  return (
    <div>
      <p className="text-[8px] font-medium text-ink">{label}</p>
      <div className="mt-0.5 rounded bg-paper p-1.5 ring-1 ring-line">
        <Line w="55%" soft />
      </div>
    </div>
  );
}

function Header({ device }: { device: Device }) {
  const { t } = useTranslation("common");
  return (
    <div className="flex items-center justify-between px-2.5 py-2">
      <span className="flex items-center gap-1">
        <Logo size={12} withName={false} />
        <span className="font-display text-[10px] font-medium text-ink">Jobsmith</span>
      </span>
      {device === "laptop" ? (
        <span className="flex items-center gap-2 text-[8px] text-muted">
          <span>{t("nav.howTo")}</span>
          <span>{t("nav.about")}</span>
        </span>
      ) : (
        <Menu aria-hidden="true" className="h-3 w-3 text-muted" />
      )}
    </div>
  );
}

function PasteMock() {
  const { t } = useTranslation("tool");
  return (
    <Card>
      <p className="font-display text-[11px] font-semibold text-ink">{t("start.title")}</p>
      <div className="mt-1.5 flex gap-1">
        <span className="rounded bg-ember px-1.5 py-0.5 text-[8px] text-white">{t("start.tabText")}</span>
        <span className="rounded bg-sunken px-1.5 py-0.5 text-[8px] text-soft">{t("start.tabLink")}</span>
      </div>
      <div className="mt-1.5 space-y-1 rounded bg-paper p-1.5 ring-1 ring-line">
        <Line />
        <Line w="92%" />
        <Line w="75%" />
        <Line w="85%" />
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 rounded border border-line bg-paper p-1.5">
        <span className="flex h-3 w-3 items-center justify-center rounded-sm bg-ok">
          <Check aria-hidden="true" className="h-2 w-2 text-white" />
        </span>
        <Line w="40%" soft />
      </div>
      <div className="mt-2.5">
        <Btn hot>{t("start.next")}</Btn>
      </div>
    </Card>
  );
}

function DetailsMock() {
  const { t } = useTranslation("form");
  return (
    <Card>
      <div className="h-1 w-full rounded-full bg-sunken">
        <div className="h-1 w-3/5 rounded-full bg-ember" />
      </div>
      <p className="mt-1.5 text-[8px] text-muted">
        {t("wizard.step", { current: 3, total: 5, title: t("wizard.steps.skills") })}
      </p>
      <div className="mt-1.5 space-y-1.5">
        <Field label={t("wizard.name")} />
        <div>
          <p className="text-[8px] font-medium text-ink">{t("fields.skills.label")}</p>
          <div className="mt-0.5 flex flex-wrap gap-1 rounded bg-paper p-1.5 ring-1 ring-line">
            {["46%", "38%", "52%"].map((w) => (
              <span
                key={w}
                className="inline-flex items-center gap-1 rounded-full bg-ember/20 px-1.5 py-0.5"
              >
                <span className="block h-1 rounded-full bg-ember-ink/60" style={{ width: 22 }} />
                <span className="text-[7px] text-ember-ink">×</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2.5">
        <Btn hot>{t("wizard.next")}</Btn>
      </div>
    </Card>
  );
}

function StyleMock() {
  const { t } = useTranslation("form");
  const looks = ["classic", "executive", "fresh"] as const;
  return (
    <Card>
      <p className="text-[8px] font-medium text-ink">{t("language.title")}</p>
      <div className="mt-0.5 flex items-center gap-1.5 rounded bg-paper p-1.5 ring-1 ring-line">
        <Flag code="de" />
        <span className="flex-1 text-[8px] text-ink">Deutsch</span>
        <ChevronDown aria-hidden="true" className="h-2.5 w-2.5 text-muted" />
      </div>
      <p className="mt-2 text-[8px] font-medium text-ink">{t("look.title")}</p>
      <div className="mt-0.5 grid grid-cols-3 gap-1.5">
        {looks.map((id, i) => (
          <div key={id}>
            <img
              src={`/templates/${id}.png`}
              alt=""
              className={`aspect-[1/1.414] w-full rounded bg-white object-cover object-top ring-2 ${
                i === 1 ? "ring-ember" : "ring-line-strong"
              }`}
            />
            <p className="mt-0.5 text-center text-[7px] text-muted">{t(`look.${id}`)}</p>
          </div>
        ))}
      </div>
      <div className="mt-2.5">
        <Btn hot>{t("wizard.generate")}</Btn>
      </div>
    </Card>
  );
}

function DownloadMock() {
  const { t } = useTranslation(["results", "form"]);
  const files = ["resume", "letterPdf", "letterTxt"] as const;
  return (
    <div className="relative pt-3">
      <Card>
        <p className="font-display text-[11px] font-semibold text-ink">{t("title")}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {files.map((k) => (
            <span
              key={k}
              className="inline-flex items-center gap-1 rounded bg-sunken px-1.5 py-1 text-[7px] text-ink"
            >
              <Download aria-hidden="true" className="h-2 w-2" />
              {t(`files.${k}`)}
            </span>
          ))}
        </div>
        <div className="mt-2 space-y-1">
          <Line />
          <Line w="80%" soft />
        </div>
      </Card>
      <div className="absolute end-1 top-0 flex max-w-[88%] animate-pulse items-start gap-1 rounded-md bg-ok px-2 py-1 text-[7px] font-medium text-white shadow">
        <Check aria-hidden="true" className="mt-px h-2.5 w-2.5 shrink-0" />
        <span className="line-clamp-2">{t("form:wizard.downloading")}</span>
      </div>
    </div>
  );
}

function CopyMock() {
  const { t } = useTranslation("results");
  return (
    <Card>
      <p className="text-[8px] uppercase tracking-wide text-muted">{t("tapToCopy")}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {(["email", "phone"] as const).map((k) => (
          <span
            key={k}
            className="inline-flex items-center gap-1 rounded bg-sunken px-1.5 py-1 text-[8px] text-ink"
          >
            {t(`details.${k}`)}
            <Copy aria-hidden="true" className="h-2 w-2 text-muted" />
          </span>
        ))}
      </div>
      <p className="mt-2 text-[9px] font-semibold text-ink">{t("qa.title")}</p>
      <div className="mt-1 rounded bg-paper p-1.5 ring-1 ring-line">
        <Line w="70%" soft />
      </div>
      <div className="mt-1.5 rounded-md bg-paper/60 p-1.5 ring-1 ring-line">
        <div className="space-y-1">
          <Line />
          <Line w="85%" />
          <Line w="60%" />
        </div>
        <div className="mt-1.5 flex justify-end">
          <span className="relative inline-flex animate-pulse items-center gap-1 rounded bg-sunken px-1.5 py-0.5 text-[8px] text-ink ring-2 ring-ember/50">
            <Copy aria-hidden="true" className="h-2 w-2" />
            {t("qa.copy")}
          </span>
        </div>
      </div>
    </Card>
  );
}

export function DeviceFrame({ device, children }: { device: Device; children: ReactNode }) {
  if (device === "phone") {
    return (
      <div
        aria-hidden="true"
        className="mx-auto w-[210px] rounded-[26px] border-[5px] border-stone-800 bg-paper p-1 shadow-lg ring-1 ring-line"
      >
        <div className="mx-auto mb-1 h-1 w-10 rounded-full bg-stone-800/50" />
        <div className="h-[330px] overflow-hidden rounded-[18px] bg-paper">{children}</div>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-md">
      <div className="rounded-xl border-[5px] border-stone-800 bg-paper shadow-lg ring-1 ring-line">
        <div className="flex items-center gap-1 border-b border-line bg-sunken px-2 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-bad" />
          <span className="h-1.5 w-1.5 rounded-full bg-warn" />
          <span className="h-1.5 w-1.5 rounded-full bg-ok" />
          <span className="ms-2 flex-1 rounded bg-surface px-2 py-0.5 text-[7px] text-muted">
            jobsmith
          </span>
        </div>
        <div className="h-[230px] overflow-hidden">{children}</div>
      </div>
      <div className="mx-auto h-1.5 w-3/4 rounded-b-xl bg-line-strong" />
    </div>
  );
}

export function StepMock({ step, device }: { step: StepId; device: Device }) {
  return (
    <DeviceFrame device={device}>
      <Header device={device} />
      <div className="px-2.5 pb-2.5">
        {step === "paste" && <PasteMock />}
        {step === "details" && <DetailsMock />}
        {step === "style" && <StyleMock />}
        {step === "download" && <DownloadMock />}
        {step === "copy" && <CopyMock />}
      </div>
    </DeviceFrame>
  );
}