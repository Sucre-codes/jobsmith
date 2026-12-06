import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Flag } from "../flags";

type Option = { code: string; name: string };

type Props = {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (code: string) => void;
  variant?: "header" | "field";
};

export default function LanguageSelect({
  label,
  value,
  options,
  onChange,
  variant = "header",
}: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const field = variant === "field";

  const current = options.find((o) => o.code === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent | TouchEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
    };
  }, [open]);

  function show() {
    setActive(Math.max(0, options.findIndex((o) => o.code === value)));
    setOpen(true);
  }

  function pick(code: string) {
    onChange(code);
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(options[active].code);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={root} className={`relative ${field ? "w-full" : ""}`}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={
          field
            ? "flex w-full items-center gap-3 rounded-lg bg-paper px-3 py-2.5 text-ink ring-1 ring-line focus:ring-ember"
            : "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-soft hover:bg-sunken"
        }
      >
        <Flag code={current.code} />
        <span className={field ? "flex-1 text-start" : "hidden sm:inline"}>{current.name}</span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
      </button>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          className={`absolute z-40 mt-1 max-h-72 overflow-auto rounded-xl border border-line bg-surface p-1 shadow-lg ${
            field ? "inset-x-0" : "end-0 min-w-52"
          }`}
        >
          {options.map((o, i) => (
            <li
              key={o.code}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={o.code === value}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(o.code)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                i === active ? "bg-sunken text-ink" : "text-soft"
              }`}
            >
              <Flag code={o.code} />
              <span className="flex-1">{o.name}</span>
              {o.code === value && (
                <Check aria-hidden="true" className="h-4 w-4 text-ember-text" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}