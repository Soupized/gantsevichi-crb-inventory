import { DEVICE_TYPES, EQUIPMENT_STATUSES } from "../utils.js";
import { SearchIcon } from "./Icons.jsx";

export default function FilterBar({
  filters,
  cabinets,
  typeDisabled = false,
  statusFixed = "",
  onChange,
  onReset
}) {
  const set = (name) => (event) => onChange(name, event.target.value);

  return (
    <div className="filter-bar" aria-label="Фильтры реестра">
      <div className="search-box">
        <SearchIcon />
        <input
          value={filters.query}
          onChange={set("query")}
          placeholder="Поиск по реестру..."
          aria-label="Поиск по реестру"
        />
      </div>

      <select
        className="filter-select"
        value={statusFixed || filters.status}
        onChange={set("status")}
        disabled={Boolean(statusFixed)}
        aria-label="Фильтр по статусу"
        title={statusFixed ? "Статус задан выбранным разделом" : undefined}
      >
        <option value="all">Все статусы</option>
        {EQUIPMENT_STATUSES.map((status) => (
          <option key={status.value} value={status.value}>{status.label}</option>
        ))}
      </select>

      <select
        className="filter-select"
        value={filters.cabinet}
        onChange={set("cabinet")}
        aria-label="Фильтр по кабинету"
      >
        <option value="all">Все кабинеты</option>
        {cabinets.map((cabinet) => (
          <option key={cabinet} value={cabinet}>{cabinet}</option>
        ))}
      </select>

      <select
        className="filter-select"
        value={filters.type}
        onChange={set("type")}
        disabled={typeDisabled}
        aria-label="Фильтр по типу периферии"
        title={typeDisabled ? "Тип доступен для периферии" : undefined}
      >
        <option value="all">Все типы</option>
        {DEVICE_TYPES.map((type) => (
          <option key={type.value} value={type.value}>{type.label}</option>
        ))}
      </select>

      <button type="button" className="btn btn-secondary filter-reset" onClick={onReset}>
        Сбросить
      </button>
    </div>
  );
}
