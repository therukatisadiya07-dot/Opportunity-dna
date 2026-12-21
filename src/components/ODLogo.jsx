// Precision architectural brand mark for OpportunityDNA
export default function ODLogo({ size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.24"
      />
      <path
        d="M8.5 7.5C8.5 11.5 19.5 11.5 19.5 15.5C19.5 18.2 16.5 19.6 14 20.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M19.5 7.5C19.5 11.5 8.5 11.5 8.5 15.5C8.5 18.2 11.5 19.6 14 20.5"
        stroke="var(--primary)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <line x1="10.2" y1="10.4" x2="17.8" y2="10.4" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="10.2" y1="17.1" x2="17.8" y2="17.1" stroke="var(--primary)" strokeOpacity="0.65" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="14" cy="13.8" r="1.7" fill="var(--primary)" />
    </svg>
  );
}
