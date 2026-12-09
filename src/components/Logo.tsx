interface LogoProps {
  size?: number;
}

export function Logo({ size = 36 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 transition-transform duration-200 hover:scale-105 hover:-rotate-3"
    >
      <rect width="40" height="40" rx="12" fill="#E9DDFB" />
      <rect
        x="4"
        y="4"
        width="32"
        height="32"
        rx="9"
        fill="#FFF9EF"
        stroke="#393444"
        strokeWidth="1.5"
      />
      <circle cx="18.5" cy="18.5" r="7" fill="#DDF3E4" stroke="#393444" strokeWidth="2" />
      <path
        d="M23.5 23.5L29 29"
        stroke="#393444"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16 18.5L17.8 20.3L21.3 16.8"
        stroke="#393444"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
