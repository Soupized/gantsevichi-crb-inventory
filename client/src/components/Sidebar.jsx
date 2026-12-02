import {
  ArchiveIcon,
  ChartIcon,
  DatabaseIcon,
  GridIcon,
  KeyboardIcon,
  LogOutIcon,
  MonitorIcon,
  SettingsIcon,
  WrenchIcon
} from "./Icons.jsx";

const workItems = [
  { id: "all", label: "Вся техника", icon: GridIcon, countKey: "all" },
  { id: "computers", label: "Компьютеры", icon: MonitorIcon, countKey: "computers" },
  { id: "peripherals", label: "Периферия", icon: KeyboardIcon, countKey: "peripherals" },
  { id: "maintenance", label: "Обслуживание", icon: WrenchIcon, countKey: "maintenance" },
  { id: "archive", label: "Архив", icon: ArchiveIcon, countKey: "archive" }
];

const dataItems = [
  { id: "data", label: "Данные", icon: DatabaseIcon },
  { id: "reports", label: "Отчёты", icon: ChartIcon },
  { id: "settings", label: "Настройки", icon: SettingsIcon }
];

export default function Sidebar({ view, counts, open, onSelect, onClose, onLogout }) {
  const renderItem = (item) => {
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        className={`nav-item ${view === item.id ? "active" : ""}`}
        onClick={() => {
          onSelect(item.id);
          onClose();
        }}
        aria-current={view === item.id ? "page" : undefined}
      >
        <Icon />
        <span className="nav-label">{item.label}</span>
        {item.countKey ? <span className="nav-count">{counts[item.countKey] ?? 0}</span> : null}
      </button>
    );
  };

  return (
    <>
      <div className={`sidebar-scrim ${open ? "open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">ГЦРБ</div>
          <div>
            <strong>Учёт техники</strong>
            <span>Ганцевичская ЦРБ</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Разделы учёта">
          <p className="sidebar-section-label">Рабочая область</p>
          {workItems.map(renderItem)}

          <p className="sidebar-section-label">Управление данными</p>
          {dataItems.map(renderItem)}
        </nav>

        <div className="sidebar-account">
          <div className="account-avatar">А</div>
          <div className="account-text">
            <strong>Администратор</strong>
            <span>Локальная база</span>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-logout"
            title="Выйти"
            aria-label="Выйти"
            onClick={onLogout}
          >
            <LogOutIcon />
          </button>
        </div>
      </aside>
    </>
  );
}
