import { Laptop, Smartphone } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Device } from "./Mocks";

type Props = {
  value: Device;
  onChange: (device: Device) => void;
};

const ITEMS = [
  { id: "laptop", icon: Laptop },
  { id: "phone", icon: Smartphone },
] as const;

export default function DeviceToggle({ value, onChange }: Props) {
  const { t } = useTranslation("howto");
  return (
    <div role="radiogroup" aria-label={t("device.label")} className="inline-flex rounded-lg bg-sunken p-1">
      {ITEMS.map(({ id, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          onClick={() => onChange(id)}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm ${
            value === id ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          <Icon aria-hidden="true" className="h-4 w-4" />
          {t(`device.${id}`)}
        </button>
      ))}
    </div>
  );
}