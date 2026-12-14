"use client";

import { useState } from "react";

export function AuthorizationCheckbox() {
  const [authorized, setAuthorized] = useState(true);

  return (
    <label className="mb-6 flex cursor-pointer items-start gap-3 rounded-[14px] bg-[#FBF1D6] p-[14px_16px]">
      <input
        type="checkbox"
        checked={authorized}
        onChange={(event) => setAuthorized(event.target.checked)}
        className="sr-only"
      />
      <span
        className={`mt-px flex h-6 w-6 flex-none items-center justify-center rounded-[8px] ${
          authorized ? "bg-[#5FB97E]" : "border border-[#D8C9A8] bg-white"
        }`}
      >
        {authorized && (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </span>
      <span className="text-[14px] leading-[1.45] text-[#8A7234]">
        Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de la
        app.
      </span>
    </label>
  );
}
