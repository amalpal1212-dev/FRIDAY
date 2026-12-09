interface FridayLogoProps {
  size?: number;
  className?: string;
}

export function FridayLogo({ size = 28, className = "" }: FridayLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        fill="#151921"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1.2"
      />
      <path
        d="M10.5 9.5H21.5M10.5 9.5V22.5M10.5 16H18.5"
        stroke="#F3F5F8"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21.5" cy="21" r="2.2" fill="#38BDF8" />
    </svg>
  );
}
