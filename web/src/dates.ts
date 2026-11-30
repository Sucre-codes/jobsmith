export function monthLabel(ym: string, locale: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  if (!m) return ym;
  return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(
    new Date(Number(m[1]), Number(m[2]) - 1, 1)
  );
}

export function rangeLabel(
  start: string,
  end: string,
  current: boolean,
  locale: string,
  present: string
): string {
  return `${monthLabel(start, locale)} - ${current ? present : monthLabel(end, locale)}`;
}