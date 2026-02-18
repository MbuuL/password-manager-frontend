export default function LockMark({
  className,
  style,
}: {
  className?: string;
  style?: { color: string };
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      <circle
        cx="50"
        cy="50"
        r="46"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="4 3"
      />
      <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="0.5" />
      <rect
        x="33"
        y="46"
        width="34"
        height="24"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M41 46V38a9 9 0 0 1 18 0v8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="50" cy="57" r="3" fill="currentColor" opacity="0.7" />
      <line
        x1="50"
        y1="60"
        x2="50"
        y2="64"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
