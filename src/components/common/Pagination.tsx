import Button from "./Button";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  totalCount,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  totalCount: number;
}) {
  const start = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalCount);

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
      <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
        {totalCount === 0 ? (
          "No results"
        ) : (
          <>
            Showing <span className="font-medium" style={{ color: "var(--color-text-secondary)" }}>{start}–{end}</span> of{" "}
            <span className="font-medium" style={{ color: "var(--color-text-secondary)" }}>{totalCount}</span> results
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Rows per page</span>
          <select
            className="kayas-input text-xs"
            style={{ width: "auto", padding: "5px 28px 5px 10px" }}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div style={{ width: 1, height: 20, background: "var(--color-border-strong)", margin: "0 4px" }} />

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!hasPrev}
            className="w-8 h-8 flex items-center justify-center rounded-md border transition-all disabled:opacity-30"
            style={{ borderColor: "var(--color-border-strong)", color: "var(--color-text-secondary)" }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <div className="px-3 text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
            {currentPage} / {Math.max(totalPages, 1)}
          </div>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!hasNext}
            className="w-8 h-8 flex items-center justify-center rounded-md border transition-all disabled:opacity-30"
            style={{ borderColor: "var(--color-border-strong)", color: "var(--color-text-secondary)" }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 11l4-4-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}