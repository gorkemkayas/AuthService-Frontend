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
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="text-sm text-slate-600 dark:text-slate-300">
        {totalCount === 0 ? (
          "Showing 0 of 0"
        ) : (
          <>
            Showing <b>{start}</b>-<b>{end}</b> of <b>{totalCount}</b>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600 dark:text-slate-300">Page size</span>
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />

        <Button variant="secondary" onClick={() => onPageChange(currentPage - 1)} disabled={!hasPrev}>
          Previous
        </Button>
        <div className="text-sm text-slate-700 dark:text-slate-200">
          Page <b>{currentPage}</b> of <b>{Math.max(totalPages, 1)}</b>
        </div>
        <Button variant="secondary" onClick={() => onPageChange(currentPage + 1)} disabled={!hasNext}>
          Next
        </Button>
      </div>
    </div>
  );
}