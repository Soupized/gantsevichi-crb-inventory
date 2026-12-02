import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";
import { deviceLabel, formatDate, statusLabel } from "./utils.js";
import ComputerDetails from "./components/ComputerDetails.jsx";
import ComputerForm from "./components/ComputerForm.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import DataManagement from "./components/DataManagement.jsx";
import DeviceForm from "./components/DeviceForm.jsx";
import EmptyState from "./components/EmptyState.jsx";
import FilterBar from "./components/FilterBar.jsx";
import Login from "./components/Login.jsx";
import Modal from "./components/Modal.jsx";
import Pagination from "./components/Pagination.jsx";
import RegistryTable from "./components/RegistryTable.jsx";
import ReportsView from "./components/ReportsView.jsx";
import SettingsView from "./components/SettingsView.jsx";
import Sidebar from "./components/Sidebar.jsx";
import {
  AlertIcon,
  CheckIcon,
  DownloadIcon,
  MenuIcon,
  PlusIcon,
  RefreshIcon
} from "./components/Icons.jsx";

const EMPTY_FILTERS = {
  query: "",
  status: "all",
  cabinet: "all",
  type: "all"
};

const VIEW_TITLES = {
  all: "Вся техника",
  computers: "Компьютеры",
  peripherals: "Периферия",
  maintenance: "Обслуживание",
  archive: "Архив",
  data: "Управление данными",
  reports: "Отчёты",
  settings: "Настройки"
};

const REGISTRY_VIEWS = new Set(["all", "computers", "peripherals", "maintenance", "archive"]);

function dateOnly(value) {
  return value ? String(value).slice(0, 10) : "";
}

function plural(count, forms) {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 14) return forms[2];
  if (last === 1) return forms[0];
  if (last >= 2 && last <= 4) return forms[1];
  return forms[2];
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${(status || "InUse").toLowerCase()}`}>
      {statusLabel(status)}
    </span>
  );
}

function TypeBadge({ type }) {
  return (
    <span className={`type-badge type-${(type || "Other").toLowerCase()}`}>
      {deviceLabel(type)}
    </span>
  );
}

export default function App() {
  const [auth, setAuth] = useState(null);
  const [allComputers, setAllComputers] = useState([]);
  const [allDevices, setAllDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [expandedKey, setExpandedKey] = useState("");
  const [computerModal, setComputerModal] = useState(null);
  const [deviceModal, setDeviceModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const restoreInputRef = useRef(null);
  const importCompRef = useRef(null);
  const importDevRef = useRef(null);
  const addMenuRef = useRef(null);
  const exportMenuRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.getAuthStatus()
      .then((status) => {
        if (active) setAuth(status.authenticated === true);
      })
      .catch(() => {
        if (active) setAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadBase = useCallback(async () => {
    const [computersData, devicesData] = await Promise.all([
      api.getComputers(),
      api.getDevices()
    ]);
    setAllComputers(computersData);
    setAllDevices(devicesData);
  }, []);

  const loadAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      await loadBase();
      setError("");
    } catch (err) {
      if (err.status === 401) setAuth(false);
      else setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [loadBase]);

  useEffect(() => {
    if (auth === true) loadAll();
  }, [auth, loadAll]);

  useEffect(() => {
    setFilters({ ...EMPTY_FILTERS });
    setPage(1);
    setExpandedKey("");
  }, [view]);

  useEffect(() => {
    setPage(1);
    setExpandedKey("");
  }, [filters, pageSize]);

  useEffect(() => {
    document.title = `${VIEW_TITLES[view] ?? "Учёт техники"} — Учёт техники`;
  }, [view]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const computerRows = useMemo(
    () => allComputers.map((computer) => {
      const devices = computer.devices ?? [];
      return {
        key: `computer-${computer.id}`,
        kind: "computer",
        raw: computer,
        id: computer.id,
        inventoryNumber: computer.inventoryNumber || "",
        name: computer.model || "Компьютер",
        cabinet: computer.location?.trim() || "",
        status: computer.status || "InUse",
        type: "",
        typeLabel: "Компьютер",
        date: dateOnly(computer.createdAt || computer.commissionedOn),
        decommissionedOn: dateOnly(computer.decommissionedOn),
        decommissionReason: computer.decommissionReason || "",
        linkedComputer: "",
        deviceCount: devices.length,
        searchText: [
          computer.inventoryNumber,
          computer.model,
          computer.location,
          computer.assignedTo,
          computer.notes,
          ...devices.map((device) => device.inventoryNumber)
        ].filter(Boolean).join(" ").toLowerCase()
      };
    }),
    [allComputers]
  );

  const computerMap = useMemo(
    () => new Map(allComputers.map((computer) => [computer.id, computer])),
    [allComputers]
  );

  const deviceRows = useMemo(
    () => allDevices.map((device) => {
      const linkedComputer = device.computerId ? computerMap.get(device.computerId) : null;
      return {
        key: `device-${device.id}`,
        kind: "device",
        raw: device,
        id: device.id,
        inventoryNumber: device.inventoryNumber || "",
        name: [device.manufacturer, device.model].filter(Boolean).join(" ") || deviceLabel(device.type),
        cabinet: linkedComputer?.location?.trim() || "",
        status: device.status || "InUse",
        type: device.type || "Other",
        typeLabel: deviceLabel(device.type),
        date: dateOnly(device.createdAt),
        decommissionedOn: dateOnly(device.decommissionedOn),
        decommissionReason: device.decommissionReason || "",
        linkedComputer: device.computerInventoryNumber || "",
        deviceCount: 0,
        searchText: [
          device.inventoryNumber,
          device.manufacturer,
          device.model,
          device.serialNumber,
          device.computerInventoryNumber,
          deviceLabel(device.type),
          linkedComputer?.location
        ].filter(Boolean).join(" ").toLowerCase()
      };
    }),
    [allDevices, computerMap]
  );

  const allRows = useMemo(
    () => [...computerRows, ...deviceRows].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "computer" ? -1 : 1;
      return a.inventoryNumber.localeCompare(b.inventoryNumber, "ru", { numeric: true });
    }),
    [computerRows, deviceRows]
  );

  const counts = useMemo(() => ({
    all: allRows.length,
    computers: allComputers.length,
    peripherals: allDevices.length,
    maintenance: allRows.filter((row) => row.status === "InRepair").length,
    archive: allRows.filter((row) => row.status === "WrittenOff").length
  }), [allRows, allComputers.length, allDevices.length]);

  const viewRows = useMemo(() => {
    if (view === "computers") return computerRows;
    if (view === "peripherals") return deviceRows;
    if (view === "maintenance") return allRows.filter((row) => row.status === "InRepair");
    if (view === "archive") return allRows.filter((row) => row.status === "WrittenOff");
    return allRows;
  }, [view, computerRows, deviceRows, allRows]);

  const cabinets = useMemo(
    () => Array.from(new Set(allRows.map((row) => row.cabinet).filter(Boolean)))
      .sort((a, b) => a.localeCompare(b, "ru")),
    [allRows]
  );

  const statusFixed = view === "maintenance" ? "InRepair" : view === "archive" ? "WrittenOff" : "";
  const typeDisabled = view === "computers";

  const filteredRows = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return viewRows.filter((row) => {
      if (statusFixed && row.status !== statusFixed) return false;
      if (!statusFixed && filters.status !== "all" && row.status !== filters.status) return false;
      if (filters.cabinet !== "all" && row.cabinet !== filters.cabinet) return false;
      if (!typeDisabled && filters.type !== "all" && row.type !== filters.type) return false;
      if (query && !row.searchText.includes(query)) return false;
      return true;
    });
  }, [viewRows, filters, statusFixed, typeDisabled]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const pageRows = useMemo(
    () => filteredRows.slice((page - 1) * pageSize, page * pageSize),
    [filteredRows, page, pageSize]
  );

  const updateFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
    setPage(1);
    setExpandedKey("");
  };

  const handleLogin = () => {
    setError("");
    setLoading(true);
    setAuth(true);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {}
    setAllComputers([]);
    setAllDevices([]);
    setError("");
    setAuth(false);
  };

  const openCreateComputer = () => setComputerModal({ mode: "create", computer: null });
  const openEditComputer = (computer) => setComputerModal({ mode: "edit", computer });
  const openCreateDevice = (computerId = "") =>
    setDeviceModal({
      mode: "create",
      device: null,
      presetComputerId: computerId ? String(computerId) : ""
    });
  const openEditDevice = (device) => setDeviceModal({ mode: "edit", device, presetComputerId: "" });

  const handleSaveComputer = async (payload) => {
    const isEditing = computerModal?.mode === "edit";
    if (isEditing) await api.updateComputer(computerModal.computer.id, payload);
    else await api.createComputer(payload);
    setComputerModal(null);
    await loadAll({ silent: true });
    setToast(isEditing ? "Компьютер обновлён" : "Компьютер добавлен");
  };

  const handleSaveDevice = async (payload) => {
    const isEditing = deviceModal?.mode === "edit";
    if (isEditing) await api.updateDevice(deviceModal.device.id, payload);
    else await api.createDevice(payload);
    setDeviceModal(null);
    await loadAll({ silent: true });
    setToast(isEditing ? "Устройство обновлено" : "Устройство добавлено");
  };

  const handleDeleteComputer = (computer) => {
    setConfirm({
      title: "Удалить компьютер?",
      message: `Компьютер № ${computer.inventoryNumber} будет удалён из учёта. Привязанная периферия останется в базе без привязки к компьютеру.`,
      confirmLabel: "Удалить компьютер",
      onConfirm: async () => {
        await api.deleteComputer(computer.id);
        await loadAll({ silent: true });
        setToast("Компьютер удалён");
      }
    });
  };

  const handleDeleteDevice = (device) => {
    setConfirm({
      title: "Удалить устройство?",
      message: `Устройство № ${device.inventoryNumber} будет удалено из учёта.`,
      confirmLabel: "Удалить устройство",
      onConfirm: async () => {
        await api.deleteDevice(device.id);
        await loadAll({ silent: true });
        setToast("Устройство удалено");
      }
    });
  };

  const runAction = async (label, fn, { reload = false } = {}) => {
    setBusyAction(label);
    try {
      const result = await fn();
      if (reload) await loadAll({ silent: true });
      return result;
    } finally {
      setBusyAction("");
    }
  };

  const handleBackupDownload = async () => {
    try {
      await runAction("backup", () => api.downloadBackup());
      setToast("Резервная копия скачана (файл .db)");
    } catch (err) {
      setToast(err.message);
    }
  };

  const handleRestoreFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setConfirm({
      title: "Восстановить базу из копии?",
      message: `Текущие данные будут заменены содержимым файла «${file.name}». Рекомендуется заранее скачать текущую резервную копию.`,
      confirmLabel: "Восстановить",
      onConfirm: async () => {
        const result = await runAction("restore", () => api.restoreBackup(file), { reload: true });
        setToast(result?.message || "База данных восстановлена");
      }
    });
  };

  const handleExport = async (kind) => {
    try {
      if (kind === "computers") await runAction("export", () => api.exportComputersCsv());
      else await runAction("export", () => api.exportDevicesCsv());
      setToast("CSV-файл выгружен");
    } catch (err) {
      setToast(err.message);
    }
  };

  const handleImport = async (kind, file) => {
    if (!file) return;
    try {
      const fn = kind === "computers" ? api.importComputersCsv : api.importDevicesCsv;
      const result = await runAction("import", () => fn(file, "upsert"), { reload: true });
      const parts = [`добавлено: ${result.created ?? 0}`, `обновлено: ${result.updated ?? 0}`];
      if (result.skipped) parts.push(`пропущено: ${result.skipped}`);
      if (result.errors?.length) parts.push(`ошибок: ${result.errors.length}`);
      setToast(`Импорт завершён (${parts.join(", ")})`);
    } catch (err) {
      setToast(err.message);
    }
  };

  const toggleExpanded = (key) => {
    setExpandedKey((current) => (current === key ? "" : key));
  };

  const handleEditRow = (row) => {
    if (row.kind === "computer") openEditComputer(row.raw);
    else openEditDevice(row.raw);
  };

  const handleDeleteRow = (row) => {
    if (row.kind === "computer") handleDeleteComputer(row.raw);
    else handleDeleteDevice(row.raw);
  };

  const handleAddDeviceToComputer = (computer) => openCreateDevice(computer.id);

  if (auth === null) {
    return (
      <div className="loading-state" role="status">
        <span className="spinner" />
        Проверка доступа…
      </div>
    );
  }

  if (auth === false) {
    return <Login onSuccess={handleLogin} />;
  }

  const isRegistryView = REGISTRY_VIEWS.has(view);
  const viewTitle = VIEW_TITLES[view] || "Учёт техники";
  const totalLabel = `${viewRows.length} ${plural(viewRows.length, ["запись", "записи", "записей"])}`;
  const countLabel = filteredRows.length === viewRows.length
    ? `Всего ${totalLabel}`
    : `Найдено ${filteredRows.length} из ${viewRows.length}`;

  const columns = view === "computers"
    ? [
        { key: "inventory", label: "Инв. №", render: (row) => <strong>{row.inventoryNumber}</strong> },
        { key: "name", label: "Наименование", render: (row) => row.name },
        { key: "cabinet", label: "Кабинет", render: (row) => row.cabinet || <span className="muted">—</span> },
        { key: "status", label: "Статус", render: (row) => <StatusBadge status={row.status} /> },
        { key: "date", label: "Дата учёта", render: (row) => row.date ? formatDate(row.date) : <span className="muted">—</span> },
        { key: "devices", label: "Периферия", render: (row) => <span className="muted">{row.deviceCount} ед.</span> }
      ]
    : view === "peripherals"
      ? [
          { key: "type", label: "Тип", render: (row) => <TypeBadge type={row.type} /> },
          { key: "inventory", label: "Инв. №", render: (row) => <strong>{row.inventoryNumber}</strong> },
          { key: "name", label: "Наименование", render: (row) => row.name },
          { key: "cabinet", label: "Кабинет", render: (row) => row.cabinet || <span className="muted">—</span> },
          { key: "status", label: "Статус", render: (row) => <StatusBadge status={row.status} /> },
          {
            key: "computer",
            label: "Компьютер",
            render: (row) => row.linkedComputer
              ? <span className="linked-pc">№ {row.linkedComputer}</span>
              : <span className="muted">Без привязки</span>
          },
          { key: "date", label: "Дата учёта", render: (row) => row.date ? formatDate(row.date) : <span className="muted">—</span> }
        ]
      : [
          {
            key: "category",
            label: "Категория",
            render: (row) => row.kind === "computer"
              ? <span className="category-badge category-computer">Компьютер</span>
              : <TypeBadge type={row.type} />
          },
          { key: "inventory", label: "Инв. №", render: (row) => <strong>{row.inventoryNumber}</strong> },
          { key: "name", label: "Наименование", render: (row) => row.name },
          { key: "cabinet", label: "Кабинет", render: (row) => row.cabinet || <span className="muted">—</span> },
          { key: "status", label: "Статус", render: (row) => <StatusBadge status={row.status} /> },
          ...(view === "archive"
            ? [{
                key: "written",
                label: "Списано",
                render: (row) => row.decommissionedOn
                  ? <span title={row.decommissionReason || undefined}>{formatDate(row.decommissionedOn)}</span>
                  : <span className="muted">—</span>
              }]
            : []),
          { key: "date", label: "Дата учёта", render: (row) => row.date ? formatDate(row.date) : <span className="muted">—</span> }
        ];

  const renderExpanded = (row) => (
    <ComputerDetails
      computer={row.raw}
      onAddDevice={(computer) => openCreateDevice(computer.id)}
    />
  );

  const addAction = view === "computers" ? (
    <button type="button" className="btn btn-primary" onClick={openCreateComputer}>
      <PlusIcon />
      Добавить компьютер
    </button>
  ) : view === "peripherals" ? (
    <button type="button" className="btn btn-primary" onClick={() => openCreateDevice()}>
      <PlusIcon />
      Добавить периферию
    </button>
  ) : isRegistryView ? (
    <details className="menu" ref={addMenuRef}>
      <summary className="btn btn-primary"><PlusIcon />Добавить</summary>
      <div className="menu-popover">
        <button type="button" onClick={() => {
          addMenuRef.current?.removeAttribute("open");
          openCreateComputer();
        }}>Компьютер</button>
        <button type="button" onClick={() => {
          addMenuRef.current?.removeAttribute("open");
          openCreateDevice();
        }}>Периферия</button>
      </div>
    </details>
  ) : null;

  const exportAction = view === "computers" ? (
    <button type="button" className="btn btn-secondary" onClick={() => handleExport("computers")} disabled={Boolean(busyAction)}>
      <DownloadIcon />
      Экспорт
    </button>
  ) : view === "peripherals" ? (
    <button type="button" className="btn btn-secondary" onClick={() => handleExport("devices")} disabled={Boolean(busyAction)}>
      <DownloadIcon />
      Экспорт
    </button>
  ) : isRegistryView ? (
    <details className="menu" ref={exportMenuRef}>
      <summary className="btn btn-secondary"><DownloadIcon />Экспорт</summary>
      <div className="menu-popover">
        <button type="button" onClick={() => {
          exportMenuRef.current?.removeAttribute("open");
          handleExport("computers");
        }}>Компьютеры CSV</button>
        <button type="button" onClick={() => {
          exportMenuRef.current?.removeAttribute("open");
          handleExport("devices");
        }}>Периферия CSV</button>
      </div>
    </details>
  ) : null;

  return (
    <div className="app-layout">
      <Sidebar
        view={view}
        counts={counts}
        open={sidebarOpen}
        onSelect={setView}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <div className="page-header">
          <div className="page-heading">
            <button
              type="button"
              className="icon-btn mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Открыть меню"
              title="Открыть меню"
            >
              <MenuIcon />
            </button>
            <div>
              <h1>{viewTitle}</h1>
              <p className="record-count">{isRegistryView ? countLabel : "Служебный раздел"}</p>
            </div>
          </div>
          <div className="page-actions">
            {addAction}
            {exportAction}
            <button
              type="button"
              className="icon-btn"
              onClick={() => loadAll()}
              disabled={loading}
              title="Обновить данные"
              aria-label="Обновить данные"
            >
              <RefreshIcon />
            </button>
          </div>
        </div>

        {error && (
          <div className="banner error" role="alert">
            <AlertIcon />
            <div>
              <strong>Не удалось загрузить данные.</strong>
              <div>{error}</div>
              <div className="banner-hint">Убедитесь, что сервер приложения запущен и доступен.</div>
            </div>
            <button type="button" className="btn btn-secondary small" onClick={() => loadAll()}>
              Повторить
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <span className="spinner" />
            Загрузка данных…
          </div>
        ) : isRegistryView ? (
          <section className="registry-view" aria-busy={Boolean(busyAction)}>
            {view === "all" ? (
              <div className="stat-strip" aria-label="Сводка по учёту">
                <span className="stat-chip"><span>Всего техники</span><strong>{counts.all}</strong></span>
                <span className="stat-chip"><span>Компьютеры</span><strong>{counts.computers}</strong></span>
                <span className="stat-chip"><span>Периферия</span><strong>{counts.peripherals}</strong></span>
                <span className={`stat-chip ${counts.maintenance ? "stat-chip-warn" : ""}`}>
                  <span>В ремонте</span><strong>{counts.maintenance}</strong>
                </span>
                <span className="stat-chip"><span>В архиве</span><strong>{counts.archive}</strong></span>
              </div>
            ) : null}

            <FilterBar
              filters={filters}
              cabinets={cabinets}
              typeDisabled={typeDisabled}
              statusFixed={statusFixed}
              onChange={updateFilter}
              onReset={resetFilters}
            />

            {filteredRows.length > 0 ? (
              <>
                <RegistryTable
                  columns={columns}
                  rows={pageRows}
                  expandedKey={expandedKey}
                  onToggleExpand={toggleExpanded}
                  renderExpanded={renderExpanded}
                  onEdit={handleEditRow}
                  onDelete={handleDeleteRow}
                  onAddDevice={handleAddDeviceToComputer}
                />
                <Pagination
                  page={page}
                  pageSize={pageSize}
                  total={filteredRows.length}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                />
              </>
            ) : (
              <EmptyState
                title={viewRows.length ? "Ничего не найдено" : "Пока нет записей"}
                text={viewRows.length
                  ? "Измените поисковый запрос или сбросьте фильтры."
                  : "Добавьте первую запись через кнопку в правом верхнем углу."}
              />
            )}
          </section>
        ) : view === "data" ? (
          <DataManagement
            busyAction={busyAction}
            restoreInputRef={restoreInputRef}
            importCompRef={importCompRef}
            importDevRef={importDevRef}
            onBackup={handleBackupDownload}
            onRestoreFile={handleRestoreFile}
            onExport={handleExport}
            onImport={handleImport}
          />
        ) : view === "reports" ? (
          <ReportsView computers={allComputers} devices={allDevices} />
        ) : (
          <SettingsView counts={counts} onLogout={handleLogout} />
        )}
      </main>

      {computerModal && (
        <Modal
          title={computerModal.mode === "edit" ? "Редактирование компьютера" : "Новый компьютер"}
          subtitle={computerModal.mode === "edit"
            ? `Инвентарный № ${computerModal.computer.inventoryNumber}`
            : "Заполните данные о компьютере"}
          onClose={() => setComputerModal(null)}
        >
          <ComputerForm
            initial={computerModal.computer}
            onSubmit={handleSaveComputer}
            onCancel={() => setComputerModal(null)}
          />
        </Modal>
      )}

      {deviceModal && (
        <Modal
          title={deviceModal.mode === "edit" ? "Редактирование устройства" : "Новое устройство"}
          subtitle={deviceModal.mode === "edit"
            ? `Инвентарный № ${deviceModal.device.inventoryNumber}`
            : "Мышь, клавиатура, монитор или другое оборудование"}
          onClose={() => setDeviceModal(null)}
        >
          <DeviceForm
            initial={deviceModal.device}
            computers={allComputers}
            presetComputerId={deviceModal.presetComputerId}
            onSubmit={handleSaveDevice}
            onCancel={() => setDeviceModal(null)}
          />
        </Modal>
      )}

      {confirm && <ConfirmDialog config={confirm} onClose={() => setConfirm(null)} />}

      {toast && (
        <div className="toast" role="status">
          <CheckIcon />
          {toast}
        </div>
      )}
    </div>
  );
}
