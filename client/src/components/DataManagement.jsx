import { DatabaseIcon, DownloadIcon, UploadIcon } from "./Icons.jsx";

export default function DataManagement({
  busyAction,
  restoreInputRef,
  importCompRef,
  importDevRef,
  onBackup,
  onRestoreFile,
  onExport,
  onImport
}) {
  const busy = Boolean(busyAction);

  return (
    <div className="data-page">
      <section className="data-panel">
        <div className="data-panel-head">
          <span className="data-panel-icon"><DatabaseIcon /></span>
          <div>
            <h2>Резервная копия SQLite</h2>
            <p>Полная копия базы в формате `.db`. Делайте её перед обновлениями и массовым импортом.</p>
          </div>
        </div>
        <div className="data-actions">
          <button type="button" className="btn btn-primary" onClick={onBackup} disabled={busy}>
            <DownloadIcon />
            Скачать резервную копию
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => restoreInputRef.current?.click()}
            disabled={busy}
          >
            <UploadIcon />
            Восстановить из `.db`
          </button>
          <input
            ref={restoreInputRef}
            type="file"
            accept=".db,.sqlite,.sqlite3,application/x-sqlite3"
            hidden
            onChange={onRestoreFile}
          />
        </div>
      </section>

      <section className="data-panel">
        <div className="data-panel-head">
          <span className="data-panel-icon"><DownloadIcon /></span>
          <div>
            <h2>Экспорт в CSV</h2>
            <p>CSV в UTF-8 открывается в Excel, LibreOffice и Google Sheets. Удобно для отчётов и печати.</p>
          </div>
        </div>
        <div className="data-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onExport("computers")} disabled={busy}>
            Экспорт компьютеров
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onExport("devices")} disabled={busy}>
            Экспорт периферии
          </button>
        </div>
      </section>

      <section className="data-panel">
        <div className="data-panel-head">
          <span className="data-panel-icon"><UploadIcon /></span>
          <div>
            <h2>Импорт из CSV</h2>
            <p>
              Новые записи добавляются, существующие обновляются по инвентарному номеру.
              Инвентарный номер должен быть уникальным для всей техники.
            </p>
          </div>
        </div>
        <div className="data-actions">
          <button type="button" className="btn btn-secondary" onClick={() => importCompRef.current?.click()} disabled={busy}>
            Импорт компьютеров
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => importDevRef.current?.click()} disabled={busy}>
            Импорт периферии
          </button>
          <input
            ref={importCompRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onImport("computers", file);
            }}
          />
          <input
            ref={importDevRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onImport("devices", file);
            }}
          />
        </div>

        <details className="import-help">
          <summary>Подсказка по колонкам CSV</summary>
          <p>
            <strong>Компьютеры:</strong> InventoryNumber, Status (InUse/InRepair/InStock/WrittenOff),
            Model, Processor, GraphicsCard, RamGb, Storage, Motherboard, OperatingSystem, Location,
            AssignedTo, CommissionedOn, DecommissionedOn, DecommissionReason, Notes
          </p>
          <p>
            <strong>Периферия:</strong> InventoryNumber, Status, Type
            (Mouse/Keyboard/Monitor/Printer/Scanner/Ups/Other), Manufacturer, Model, SerialNumber,
            ComputerInventoryNumber, DecommissionedOn, DecommissionReason, Notes
          </p>
          <p>Даты в формате YYYY-MM-DD, кодировка UTF-8.</p>
        </details>
      </section>
    </div>
  );
}
