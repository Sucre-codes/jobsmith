import { useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteProfile, listProfiles, type SavedProfile } from "../saved";

type Props = {
  onUse: (profile: SavedProfile) => void;
};

export default function SavedProfilePicker({ onUse }: Props) {
  const { t } = useTranslation("form");
  const [profiles, setProfiles] = useState<SavedProfile[]>(() => listProfiles());

  if (profiles.length === 0) return null;

  function remove(p: SavedProfile) {
    const who = p.draft.basics.name || p.draft.basics.email;
    if (!window.confirm(t("saved.confirmDelete", { who }))) return;
    deleteProfile(p.id);
    setProfiles(listProfiles());
  }

  return (
    <div className="rounded-xl bg-paper/60 p-4 ring-1 ring-line">
      <p className="text-sm font-medium text-ink">{t("saved.title")}</p>
      <p className="mb-3 text-xs text-muted">{t("saved.device")}</p>

      <div className="flex flex-col gap-2">
        {profiles.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-3 rounded-lg bg-surface p-3 ring-1 ring-line"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{p.draft.basics.name}</p>
              <p className="truncate text-xs text-muted">{p.draft.basics.email}</p>
            </div>
            <div className="flex shrink-0 gap-3 text-sm">
              <button
                type="button"
                onClick={() => onUse(p)}
                className="font-semibold text-ember-text"
              >
                {t("saved.use")}
              </button>
              <button
                type="button"
                onClick={() => remove(p)}
                className="text-muted hover:text-bad-text"
              >
                {t("saved.delete")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}