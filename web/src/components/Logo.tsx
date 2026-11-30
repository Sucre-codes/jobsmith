type Props = {
  size?: number;
  withName?: boolean;
};

export default function Logo({ size = 28, withName = true }: Props) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        aria-hidden={withName}
        role={withName ? undefined : "img"}
        aria-label={withName ? undefined : "Jobsmith"}
      >
        <rect width="40" height="40" rx="10" fill="#C2410C" />
        <path
          d="M25 9V24a8 8 0 0 1-16 0"
          fill="none"
          stroke="#FFF7ED"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M14 8.5l1.3 2.7 2.7 1.3-2.7 1.3L14 16.5l-1.3-2.7-2.7-1.3 2.7-1.3z"
          fill="#FCD34D"
        />
      </svg>
      {withName && (
        <span className="font-display text-xl font-medium tracking-tight text-ink">Jobsmith</span>
      )}
    </span>
  );
}