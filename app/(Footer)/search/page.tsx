"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, X, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import StyleCard from "@/app/components/StyleCard";
import {
  ALLOWED_STYLES,
  ALLOWED_ITEMS,
  ALLOWED_SEASONS,
  ALLOWED_GENDERS,
  ALLOWED_COLORS,
} from "@/lib/constants";

interface Post {
  _id: string;
  images: Array<{ url: string } | string>;
}

// Swatch colors for the color filter. Keys match ALLOWED_COLORS.
const SWATCH: Record<string, string> = {
  black: "#111111",
  white: "#ffffff",
  "off-white": "#f4f1e8",
  gray: "#9ca3af",
  charcoal: "#374151",
  beige: "#e8d9bf",
  khaki: "#c3b091",
  brown: "#7b4a2a",
  navy: "#1e2a4a",
  "light-blue": "#a5c8e8",
  "denim-blue": "#4a6d94",
  "olive-green": "#6b7240",
  "sage-green": "#a3b18a",
  burgundy: "#7a1f35",
  red: "#d43c3c",
  pink: "#f2a7c0",
  cream: "#f5ecd5",
  camel: "#c19a6b",
  yellow: "#f2d14b",
  multicolor: "conic-gradient(#f87171, #facc15, #4ade80, #60a5fa, #c084fc, #f87171)",
};

const GENDER_LABEL: Record<string, string> = { menswear: "Men", womenswear: "Women" };

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-8 shrink-0 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-sm font-medium transition whitespace-nowrap cursor-pointer ${
        active ? "bg-ink text-white" : "bg-surface text-ink hover:bg-line"
      }`}
    >
      {children}
    </button>
  );
}

export default function SearchPage() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<string>("");
  const [selectedGender, setSelectedGender] = useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Wait until the user stops typing before searching.
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(input.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [input]);

  const fetchSearchResults = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (query) params.set("q", query);
      if (selectedStyles.length > 0) params.set("styles", selectedStyles.join(","));
      if (selectedItems.length > 0) params.set("items", selectedItems.join(","));
      if (selectedColors.length > 0) params.set("colors", selectedColors.join(","));
      if (selectedSeason) params.set("season", selectedSeason);
      if (selectedGender) params.set("gender", selectedGender);
      params.set("page", page.toString());
      params.set("limit", "12");

      const res = await fetch(`/api/post/search?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setPosts(data.posts);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
      }
    } catch (err) {
      console.error("Error fetching search results:", err);
    } finally {
      setLoading(false);
    }
  }, [query, selectedStyles, selectedItems, selectedColors, selectedSeason, selectedGender, page]);

  useEffect(() => {
    fetchSearchResults();
  }, [fetchSearchResults]);

  const toggleSingle = (current: string, setter: (v: string) => void, val: string) => {
    setPage(1);
    setter(current === val ? "" : val);
  };

  const toggleArrayFilter = (
    currentList: string[],
    setter: (val: string[]) => void,
    val: string
  ) => {
    setPage(1);
    setter(
      currentList.includes(val)
        ? currentList.filter((item) => item !== val)
        : [...currentList, val]
    );
  };

  const filterCount =
    selectedItems.length +
    selectedColors.length +
    (selectedSeason ? 1 : 0) +
    (selectedGender ? 1 : 0);
  const anyActive = filterCount > 0 || selectedStyles.length > 0 || query !== "";

  const clearAllFilters = () => {
    setInput("");
    setQuery("");
    setSelectedStyles([]);
    setSelectedItems([]);
    setSelectedColors([]);
    setSelectedSeason("");
    setSelectedGender("");
    setPage(1);
  };

  return (
    <div className="px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-12">
      {/* Search bar */}
      <div className="relative">
        <Search className="w-[18px] h-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search"
          aria-label="Search outfits by author, item, color or caption"
          className="w-full h-10 pl-10 pr-10 rounded-lg bg-surface text-[15px] placeholder:text-subtle focus:outline-none focus:ring-1 focus:ring-line [&::-webkit-search-cancel-button]:hidden"
        />
        {input && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setInput("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-subtle text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-3 h-3" strokeWidth={3} />
          </button>
        )}
      </div>

      {/* Filters button + style pills */}
      <div className="mt-3 -mx-4 px-4 md:mx-0 md:px-0 flex gap-2 overflow-x-auto scrollbar-none">
        <Pill active={filtersOpen || filterCount > 0} onClick={() => setFiltersOpen((o) => !o)}>
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {filterCount > 0 && (
            <span className="ml-0.5 min-w-5 h-5 px-1 rounded-full bg-white text-ink text-xs flex items-center justify-center">
              {filterCount}
            </span>
          )}
        </Pill>
        {ALLOWED_STYLES.map((style) => (
          <Pill
            key={style}
            active={selectedStyles.includes(style)}
            onClick={() => toggleArrayFilter(selectedStyles, setSelectedStyles, style)}
          >
            {style === "y2k" ? "Y2K" : label(style)}
          </Pill>
        ))}
      </div>

      {/* Expanded filters */}
      {filtersOpen && (
        <div className="mt-3 rounded-xl border border-line p-4 space-y-4">
          <section>
            <h2 className="text-xs font-semibold text-muted mb-2">Gender</h2>
            <div className="flex flex-wrap gap-2">
              {ALLOWED_GENDERS.map((g) => (
                <Pill key={g} active={selectedGender === g} onClick={() => toggleSingle(selectedGender, setSelectedGender, g)}>
                  {GENDER_LABEL[g] ?? label(g)}
                </Pill>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-xs font-semibold text-muted mb-2">Season</h2>
            <div className="flex flex-wrap gap-2">
              {ALLOWED_SEASONS.map((s) => (
                <Pill key={s} active={selectedSeason === s} onClick={() => toggleSingle(selectedSeason, setSelectedSeason, s)}>
                  {label(s)}
                </Pill>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-xs font-semibold text-muted mb-2">Items</h2>
            <div className="flex flex-wrap gap-2">
              {ALLOWED_ITEMS.map((item) => (
                <Pill
                  key={item}
                  active={selectedItems.includes(item)}
                  onClick={() => toggleArrayFilter(selectedItems, setSelectedItems, item)}
                >
                  {label(item)}
                </Pill>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-xs font-semibold text-muted mb-2">Colors</h2>
            <div className="flex flex-wrap gap-2">
              {ALLOWED_COLORS.map((color) => (
                <Pill
                  key={color}
                  active={selectedColors.includes(color)}
                  onClick={() => toggleArrayFilter(selectedColors, setSelectedColors, color)}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/10"
                    style={{ background: SWATCH[color] ?? "#ccc" }}
                  />
                  {label(color.replace(/-/g, " "))}
                </Pill>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Result count */}
      <div className="mt-5 mb-3 flex items-center justify-between text-sm">
        <p className="text-muted">
          {loading ? "Searching..." : `${totalCount} ${totalCount === 1 ? "post" : "posts"}`}
        </p>
        {anyActive && (
          <button onClick={clearAllFilters} className="font-semibold text-sky-500 hover:text-sky-700 cursor-pointer">
            Clear all
          </button>
        )}
      </div>

      {/* Results grid */}
      {loading && posts.length === 0 ? (
        <div className="grid grid-cols-3 gap-1">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-surface animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <Search className="w-10 h-10 mx-auto text-subtle" strokeWidth={1.5} />
          <p className="mt-3 font-semibold">No results found</p>
          <p className="mt-1 text-sm text-muted">Try another keyword or remove some filters.</p>
        </div>
      ) : (
        <div className={`grid grid-cols-3 gap-1 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {posts.map((post, i) => {
            const imageUrl =
              typeof post.images[0] === "string" ? post.images[0] : post.images[0]?.url;
            return imageUrl ? (
              <StyleCard key={post._id} postID={post._id} postImageURL={imageUrl} priority={i < 3} />
            ) : (
              <div key={post._id} className="aspect-[3/4] bg-surface" />
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-8">
          <button
            disabled={page === 1}
            aria-label="Previous page"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-9 h-9 rounded-full bg-surface flex items-center justify-center hover:bg-line disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-muted">
            {page} / {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            aria-label="Next page"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="w-9 h-9 rounded-full bg-surface flex items-center justify-center hover:bg-line disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
