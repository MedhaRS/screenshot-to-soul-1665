export function BrandLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Welfare monitoring logo">
      <rect width="64" height="64" rx="14" className="fill-navy-deep" />
      <path
        d="M32 12l16 6v13c0 10.5-6.7 18.2-16 21-9.300-2.800-16-10.500-16-21V18z"
        fill="none"
        className="stroke-teal"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M20 33h6l3-7 5 13 3-6h7"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
