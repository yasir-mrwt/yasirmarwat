type BrandLogoProps = {
  className?: string;
};

export function BrandLogo({ className = "brand-logo" }: BrandLogoProps) {
  return (
    <svg className={className} viewBox="0 0 116 60" aria-hidden="true">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 9 21 37M35 9 17 52H8" />
        <path d="M47 38V9M47 21Q47 9 58 9T69 21V38M69 21Q69 9 80 9T91 21V38" />
      </g>
      <circle cx="106" cy="34" r="6" fill="#81b74b" />
    </svg>
  );
}
