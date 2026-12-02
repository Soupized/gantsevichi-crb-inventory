import { ChevronLeftIcon, ChevronRightIcon } from "./Icons.jsx";

export default function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="pagination">
      <span className="pagination-info">
        Показано {from}–{to} из {total}
      </span>

      <div className="pagination-controls">
        <label className="page-size">
          <span>Строк</span>
          <select
            className="filter-select"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            aria-label="Количество строк на странице"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Предыдущая страница"
          title="Предыдущая страница"
        >
          <ChevronLeftIcon />
        </button>
        <span className="pagination-page">{page} / {pageCount}</span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Следующая страница"
          title="Следующая страница"
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}
