import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type Props<T> = {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  makeEmpty: () => T;
  max: number;
  addLabel: string;
  itemTitle: (item: T, index: number) => string;
  renderItem: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
  required?: boolean;
};

export default function RepeatableGroup<T extends object>({
  label,
  items,
  onChange,
  makeEmpty,
  max,
  addLabel,
  itemTitle,
  renderItem,
  required,
}: Props<T>) {
  const { t } = useTranslation("form");
  function updateAt(index: number, patch: Partial<T>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeAt(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function add() {
    if (items.length < max) onChange([...items, makeEmpty()]);
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink">
        {label}
        {required && <span className="text-warn-text"> *</span>}
      </p>

      <div className="flex flex-col gap-4">
        {items.map((item, index) => (
          <div key={index} className="rounded-xl bg-paper/60 p-4 ring-1 ring-line">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">{itemTitle(item, index)}</p>
              <button
                type="button"
                onClick={() => removeAt(index)}
                className="text-sm text-muted hover:text-bad-text"
              >
                {t("common.remove")}
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {renderItem(item, (patch) => updateAt(index, patch))}
            </div>
          </div>
        ))}
      </div>

      {items.length < max && (
        <button
          type="button"
          onClick={add}
          className="mt-3 w-full rounded-lg border border-dashed border-line-strong py-2.5 text-sm text-soft hover:border-ember hover:text-ink"
        >
          + {addLabel}
        </button>
      )}
    </div>
  );
}