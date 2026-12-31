export default function TMLogo({ className = "tm-logo" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TM Logo"
    >
      <defs>
        <linearGradient id="tmGlow" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>

      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="12"
        fill="#09090b"
        stroke="url(#tmGlow)"
        strokeWidth="1.75"
      />

      <path
        d="M11 16.5H24.5M17.75 16.5V32.5"
        stroke="#f4f4f5"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M25.5 32.5V17.5L31.5 26.5L37.5 17.5V32.5"
        stroke="url(#tmGlow)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}