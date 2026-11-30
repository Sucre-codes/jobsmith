import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

type Props = {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  required?: boolean;
  hint?: string;
};

const MAX_TAGS = 30;

export default function TagInput({
  label,
  value,
  onChange,
  placeholder,
  required,
  hint,
}: Props) {
  const { t } = useTranslation("form");
  const id = useId();
  const [draft, setDraft] = useState("");
  

  function addMany(raws: string[]) {
    const next = [...value];
    for (const raw of raws) {
      const tag = raw.trim().slice(0, 60);
      if (!tag || next.length >= MAX_TAGS) continue;
      if (next.some((t) => t.toLowerCase() === tag.toLowerCase())) continue;
      next.push(tag);
    }
    if (next.length !== value.length) onChange(next);
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-warn-text"> *</span>}
      </label>
        {hint && <p className="mb-1 text-xs text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2 rounded-lg bg-paper p-2 ring-1 ring-line focus-within:ring-ember">
        {value.map((tag, i) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-ember/20 px-3 py-1 text-sm text-ember-ink"
          >
            {tag}
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label={t("tags.remove", { tag })}
              className="text-ember-text hover:text-ink"
            >
              ×
            </button>
          </span>
        ))}

        <input
          id={id}
          type="text"
          value={draft}
          placeholder={value.length === 0 ? placeholder : ""}
          autoCapitalize="none"
          onChange={(e) => {
            const v = e.target.value;
            if (v.includes(",")) {
              const parts = v.split(",");
              const last = parts.pop() ?? "";
              addMany(parts);
              setDraft(last);
            } else {
              setDraft(v);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addMany([draft]);
              setDraft("");
            } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
              remove(value.length - 1);
            }
          }}
          onBlur={() => {
            addMany([draft]);
            setDraft("");
          }}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-ink outline-none"
        />
      </div>
    </div>
  );
}