import { BR, DE, ES, FR, GB, ID, IT, NL, PL, TR } from "country-flag-icons/react/3x2";

const FLAGS = { en: GB, es: ES, fr: FR, pt: BR, de: DE, it: IT, nl: NL, pl: PL, tr: TR, id: ID };

export function Flag({ code }: { code: string }) {
  const Icon = (FLAGS as Record<string, typeof GB | undefined>)[code];
  if (!Icon) return null;
  return <Icon aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/10" />;
}