interface AppLogoProps {
  size?: number;
  className?: string;
}

export function AppLogo({ size = 32, className = '' }: AppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 108 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="108" height="108" rx="22" fill="#0F172A" />
      <path d="M54 27V49" stroke="#2DD4BF" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M36.5 39A24 24 0 1 0 71.5 39"
        stroke="#F8FAFC"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <rect x="20" y="40" width="7" height="16" rx="2.5" fill="#2DD4BF" />
      <rect x="20" y="61" width="7" height="11" rx="2.5" fill="#2DD4BF" />
    </svg>
  );
}
