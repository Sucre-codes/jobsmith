import { useEffect, useState } from "react";
import type { Analysis } from "../api";
import { clearApplication, loadApplication, touchApplication, type SavedApplication } from "../application";
import JobInput from "../components/JobInput";
import WelcomeBack from "../components/WelcomeBack";
import Wizard from "../components/Wizard";
import { setScreenLabel } from "../screen";
import { clearSession, loadSession, type Session } from "../storage";
import { useTranslation } from "react-i18next";
import Faq from "../components/Faq";
import AdSlot from "../components/AdSlot";

export default function Home() {
    const { t } = useTranslation("tool");
  const [boot] = useState(() => {
    const session = loadSession();
    return { session, app: session ? null : loadApplication() };
  });
  const [restored, setRestored] = useState<Session | null>(boot.session);
  const [waiting, setWaiting] = useState<SavedApplication | null>(boot.app);
  const [analysis, setAnalysis] = useState<Analysis | null>(boot.session?.analysis ?? null);

  const screen = analysis === null ? (waiting ? "welcome" : "start") : "app";

  useEffect(() => {
    setScreenLabel(screen);
    return () => setScreenLabel("");
  }, [screen]);

  function startNewJob() {
    clearSession();
    setRestored(null);
    setAnalysis(null);
  }

  function applyForAnother() {
    const ok = window.confirm(
      t("welcome.confirmAnother")
    );
    if (!ok) return;
    clearSession();
    clearApplication();
    setRestored(null);
    setWaiting(null);
    setAnalysis(null);
  }

  function continueSaved() {
    if (!waiting) return;
    touchApplication();
    setRestored({
      analysis: waiting.analysis,
      draft: waiting.draft,
      step: 99,
      result: waiting.result,
      qa: waiting.qa,
    });
    setAnalysis(waiting.analysis);
    setWaiting(null);
  }

  return (
    <div className="flex w-full flex-col items-center gap-6 pt-2">
      {analysis !== null ? (
        <Wizard
          analysis={analysis}
          initialDraft={restored?.draft}
          initialStep={restored?.step}
          initialResult={restored?.result}
          initialQa={restored?.qa}
          onRestart={startNewJob}
          onFinish={applyForAnother}
        />
      ) : waiting ? (
        <WelcomeBack app={waiting} onContinue={continueSaved} onNew={applyForAnother} />
         ) : (
        <>
          <JobInput
            onDone={(a) => {
              setRestored(null);
              setAnalysis(a);
            }}
          />
          <AdSlot className="mt-8 max-w-xl" />
          <Faq />
        </>
      )}
    </div>
  );
}