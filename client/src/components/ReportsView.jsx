import { DEVICE_TYPES, EQUIPMENT_STATUSES, deviceLabel, statusLabel } from "../utils.js";

function countBy(items, getKey) {
  return items.reduce((acc, item) => {
    const key = getKey(item);
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
}

export default function ReportsView({ computers, devices }) {
  const allItems = [...computers, ...devices];
  const statusCounts = countBy(allItems, (item) => item.status || "InUse");
  const typeCounts = countBy(devices, (item) => item.type || "Other");
  const cabinetCounts = countBy(
    computers,
    (item) => item.location?.trim() || "Не указан"
  );
  const unassigned = devices.filter((device) => !device.computerId).length;
  const writtenOff = allItems.filter((item) => item.status === "WrittenOff").length;
  const inRepair = allItems.filter((item) => item.status === "InRepair").length;

  const cabinetRows = Object.entries(cabinetCounts).sort((a, b) => b[1] - a[1]);
  const maxCabinet = cabinetRows[0]?.[1] ?? 1;

  return (
    <div className="reports-grid">
      <section className="report-card report-summary">
        <h2>Сводка</h2>
        <div className="report-metrics">
          <div><span>Всего техники</span><strong>{allItems.length}</strong></div>
          <div><span>Компьютеры</span><strong>{computers.length}</strong></div>
          <div><span>Периферия</span><strong>{devices.length}</strong></div>
          <div><span>Без привязки</span><strong>{unassigned}</strong></div>
        </div>
      </section>

      <section className="report-card">
        <h2>По статусам</h2>
        <div className="report-list">
          {EQUIPMENT_STATUSES.map((status) => (
            <div key={status.value} className="report-list-row">
              <span className={`status-badge status-${status.value.toLowerCase()}`}>
                {status.label}
              </span>
              <strong>{statusCounts[status.value] ?? 0}</strong>
            </div>
          ))}
          <div className="report-list-row report-list-total">
            <span>Списано / в ремонте</span>
            <strong>{writtenOff} / {inRepair}</strong>
          </div>
        </div>
      </section>

      <section className="report-card">
        <h2>Периферия по типам</h2>
        <div className="report-list">
          {DEVICE_TYPES.map((type) => (
            <div key={type.value} className="report-list-row">
              <span>{deviceLabel(type.value)}</span>
              <strong>{typeCounts[type.value] ?? 0}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="report-card report-cabinets">
        <h2>Компьютеры по кабинетам</h2>
        {cabinetRows.length ? (
          <div className="cabinet-bars">
            {cabinetRows.map(([cabinet, count]) => (
              <div key={cabinet} className="cabinet-row">
                <span className="cabinet-name" title={cabinet}>{cabinet}</span>
                <span className="cabinet-track">
                  <span style={{ width: `${Math.max(8, (count / maxCabinet) * 100)}%` }} />
                </span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">Нет данных по кабинетам.</p>
        )}
      </section>

      <section className="report-card report-note">
        <h2>Что дальше</h2>
        <p>
          Отчёты строятся по уже загруженной локальной базе. Для печати используйте
          «Экспорт» в разделе «Данные»: CSV открывается в Excel и LibreOffice.
        </p>
        <p className="muted">
          Сейчас в базе: {computers.length} компьютеров, {devices.length} единиц периферии,
          в ремонте — {inRepair}, в архиве — {writtenOff}.
        </p>
      </section>
    </div>
  );
}
