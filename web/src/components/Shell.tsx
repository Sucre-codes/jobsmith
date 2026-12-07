import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { clearApplication } from "../application";
import { clearAllSavedData } from "../saved";
import { getScreenLabel } from "../screen";
import { clearSession } from "../storage";
import FeedbackDialog from "./FeedbackDialog";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import HowToModal from "./HowToModal";

function navClass({ isActive }: { isActive: boolean }): string {
  return `rounded-lg px-3 py-2 text-sm ${
    isActive ? "bg-sunken text-ink" : "text-soft hover:bg-sunken hover:text-ink"
  }`;
}

const footerLink = "underline-offset-4 hover:text-ink hover:underline";
const navButton = "rounded-lg px-3 py-2 text-sm text-soft hover:bg-sunken hover:text-ink";

export default function Shell() {
  const { t } = useTranslation(["common", "pages"]);
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    const page =
      pathname === "/about"
        ? t("pages:about.title")
        : pathname === "/how-to-use"
          ? t("pages:howTo.title")
          : pathname === "/privacy"
            ? t("pages:privacy.title")
            : pathname === "/terms"
              ? t("pages:terms.title")
              : null;
    document.title = page ? `${page} | Jobsmith` : t("common:meta.title");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t("common:meta.description"));
  }, [pathname, t]);

    useEffect(() => {
    const open = () => setFeedbackOpen(true);
    window.addEventListener("jobsmith:feedback", open);
    return () => window.removeEventListener("jobsmith:feedback", open);
  }, []);

  function getScreen(): string {
    return pathname === "/" ? getScreenLabel() || "home" : pathname.slice(1);
  }

  function deleteMyData() {
    if (!window.confirm(t("footer.confirmDelete"))) return;
    clearSession();
    clearApplication();
    clearAllSavedData();
    window.location.assign("/");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        {t("nav.skip")}
      </a>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <Link to="/" aria-label={t("nav.home")} className="rounded-lg">
          <Logo />
        </Link>

        <div className="flex items-center gap-1">
          <nav className="hidden items-center gap-1 sm:flex" aria-label={t("nav.main")}>
              <button type="button" onClick={() => setHowToOpen(true)} className={navButton}>
              {t("nav.howTo")}
            </button>
            <NavLink to="/about" className={navClass}>
              {t("nav.about")}
            </NavLink>
          </nav>
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={t("nav.menu")}
            className="rounded-lg p-2 text-muted hover:bg-sunken hover:text-ink sm:hidden"
          >
            {menuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label={t("nav.main")}
          className="mx-4 mb-2 flex flex-col rounded-xl border border-line bg-surface p-2 sm:hidden"
        >
                    <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setHowToOpen(true);
            }}
            className={`${navButton} text-start`}
          >
            {t("nav.howTo")}
          </button>
          <NavLink to="/about" className={navClass}>
            {t("nav.about")}
          </NavLink>
        </nav>
      )}

      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-10">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 pt-4 text-xs text-faint">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-line pt-4">
          <Link to="/how-to-use" className={footerLink}>
            {t("nav.howTo")}
          </Link>
          <Link to="/about" className={footerLink}>
            {t("nav.about")}
          </Link>
          <Link to="/privacy" className={footerLink}>
            {t("footer.privacy")}
          </Link>
          <Link to="/terms" className={footerLink}>
            {t("footer.terms")}
          </Link>
          <button type="button" onClick={() => setFeedbackOpen(true)} className={footerLink}>
            {t("footer.feedback")}
          </button>
          <button type="button" onClick={deleteMyData} className={footerLink}>
            {t("footer.deleteData")}
          </button>
        </div>
        <p className="mt-3 text-center">
          {t("footer.note")} {t("footer.rights", { year: new Date().getFullYear() })}
        </p>
      </footer>
      

      <FeedbackDialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        getScreen={getScreen}
      />

      <HowToModal open={howToOpen} onClose={() => setHowToOpen(false)} />
    </div>
  );
}