import { useId } from "react";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  type?: "text" | "email" | "tel";
};

export default function TextField({
  label,
  value,
  onChange,
  placeholder,
  required,
  maxLength = 150,
  type ="text"
}: Props) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-warn-text"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-paper px-3 py-2.5 text-ink outline-none ring-1 ring-line focus:ring-ember"
      />
    </div>
  );
}