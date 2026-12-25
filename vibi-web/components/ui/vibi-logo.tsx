import type { SVGProps } from "react";

type LogoProps = SVGProps<SVGSVGElement>;

/** Vibi owl mark: a calm owl whose ear tufts form a V. */
export function VibiMark({ className = "h-9 w-9", ...props }: LogoProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect fill="#315c46" height="64" rx="16" width="64" />
      <path
        d="M14 34C14 22 17 16 21 12L27 20C29.5 18.5 34.5 18.5 37 20L43 12C47 16 50 22 50 34C50 45 42 52 32 52C22 52 14 45 14 34Z"
        fill="#f6f7f3"
      />
      <circle cx="24.5" cy="33" fill="#315c46" r="4.6" />
      <circle cx="39.5" cy="33" fill="#315c46" r="4.6" />
      <circle cx="26" cy="31.5" fill="#f6f7f3" r="1.3" />
      <circle cx="41" cy="31.5" fill="#f6f7f3" r="1.3" />
      <path d="M32 37L35 41L32 44L29 41L32 37Z" fill="#315c46" />
    </svg>
  );
}

/** Full Vibi lockup: owl mark + custom geometric "vibi" wordmark. */
export function VibiLogo({ className = "h-9 w-auto", ...props }: LogoProps) {
  return (
    <svg
      aria-label="Vibi"
      className={className}
      fill="none"
      role="img"
      viewBox="0 0 164 64"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect fill="#315c46" height="64" rx="16" width="64" />
      <path
        d="M14 34C14 22 17 16 21 12L27 20C29.5 18.5 34.5 18.5 37 20L43 12C47 16 50 22 50 34C50 45 42 52 32 52C22 52 14 45 14 34Z"
        fill="#f6f7f3"
      />
      <circle cx="24.5" cy="33" fill="#315c46" r="4.6" />
      <circle cx="39.5" cy="33" fill="#315c46" r="4.6" />
      <circle cx="26" cy="31.5" fill="#f6f7f3" r="1.3" />
      <circle cx="41" cy="31.5" fill="#f6f7f3" r="1.3" />
      <path d="M32 37L35 41L32 44L29 41L32 37Z" fill="#315c46" />

      <g
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5.5"
      >
        <path d="M76 25L86 45L96 25" />
        <path d="M105 27V45" />
        <path d="M115 34.5C115 28.5 119.5 24.5 125 24.5C130.5 24.5 134.5 28.8 134.5 34.75C134.5 40.7 130.5 45 125 45C119.5 45 115 41 115 35" />
        <path d="M145 27V45" />
      </g>
      <circle cx="105" cy="17.5" fill="currentColor" r="3" />
      <circle cx="145" cy="17.5" fill="currentColor" r="3" />
      <circle cx="155" cy="45" fill="rgb(var(--moss))" r="3.2" />
    </svg>
  );
}
