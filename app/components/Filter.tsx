"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const options = [
  { value: "all", label: "All" },
  { value: "male", label: "Men" },
  { value: "female", label: "Women" },
] as const;

const Filter = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  // Read current 'sex' filter from URL query string
  const currentSex = searchParams.get("sex") || "all";

  const selectSex = (sex: (typeof options)[number]["value"]) => {
    const params = new URLSearchParams(searchParams.toString());

    if (sex !== "all") {
      params.set("sex", sex);
    } else {
      params.delete("sex");
    }

    // Triggers a fast Server Component re-render with updated query params
    replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="px-5 md:px-0 pt-4 flex gap-2 md:justify-center">
      {options.map(({ value, label }) => {
        const isActive = currentSex === value;
        return (
          <button
            key={value}
            onClick={() => selectSex(value)}
            aria-pressed={isActive}
            className={`h-9 px-4 rounded-full border text-sm font-medium cursor-pointer transition-colors
              ${isActive ? "bg-ink border-ink text-white" : "border-line text-muted hover:border-subtle"}
            `}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default Filter;
