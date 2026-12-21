interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className = 'w-9 h-9' }: LogoMarkProps) {
  return (
    <div
      className={`relative flex items-center justify-center rounded-xl bg-[#00F0FF]/12 border border-[#00F0FF]/40 shrink-0 transition-transform duration-200 hover:scale-105 ${className}`}
      style={{
        boxShadow: '0 0 20px rgba(0, 240, 255, 0.24)',
      }}
    >
      <svg
        viewBox="0 0 36 36"
        className="w-[62%] h-[62%]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M15 6v24M5.6 12.6L24.4 23.4M24.4 12.6L5.6 23.4"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.78"
        />
        <path
          d="M15 9l-2.3-2M15 9l2.3-2M15 27l-2.3 2M15 27l2.3 2"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M9 26.5L17.5 17.5L22 21.5L30 10.5"
          stroke="#00F0FF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 10.5H30V16"
          stroke="#00F0FF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
