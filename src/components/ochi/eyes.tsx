"use client";

import { useEffect, useState } from "react";

export function Eyes({
  sizeClass = "w-[130px] h-[130px] sm:w-[175px] sm:h-[175px] lg:w-[210px] lg:h-[210px]",
  centerLabel,
}: {
  sizeClass?: string;
  centerLabel?: string;
}) {
  const [rotate, setRotate] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const handleMove = (e: MouseEvent) => {
      const deltaX = e.clientX - window.innerWidth / 2;
      const deltaY = e.clientY - window.innerHeight / 2;
      const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      setRotate(angle - 270);
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <div className="w-full flex items-center justify-center gap-5 sm:gap-8">
      {[0, 1].map((idx) => (
        <div
          key={idx}
          className={`relative bg-[#F4F4F4] border-2 border-[#212121]/70 rounded-full flex items-center justify-center shadow-lg ${sizeClass}`}
        >
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
            style={{
              transform: `rotate(${rotate}deg)`,
            }}
          >
            <circle cx="100" cy="100" r="98" fill="#F4F4F4" />
            <circle cx="100" cy="100" r="58" fill="#181818" />
            <circle cx="100" cy="52" r="9" fill="#F4F4F4" />
          </svg>
          {centerLabel && (
            <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xs sm:text-sm uppercase font-neue font-medium tracking-wider text-[#F1F1F1]">
              {centerLabel}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
