import packageInfo from "../../package.json";
import { DatabaseIcon, LogOutIcon, MonitorIcon, SettingsIcon } from "./Icons.jsx";

export default function SettingsView({ onLogout, counts }) {
  return (
    <div className="settings-grid">
      <section className="settings-card">
        <span className="settings-icon"><MonitorIcon /></span>
        <div>
          <h2>Приложение</h2>
          <dl className="settings-list">
            <div><dt>Название</dt><dd>Учёт техники Ганцевичской ЦРБ</dd></div>
            <div><dt>Версия</dt><dd>{packageInfo.version}</dd></div>
            <div><dt>Режим</dt><dd>Локальная база</dd></div>
            <div><dt>Записей</dt><dd>{counts.all}</dd></div>
          </dl>
        </div>
      </section>

      <section className="settings-card">
        <span className="settings-icon"><DatabaseIcon /></span>
        <div>
          <h2>Данные</h2>
          <p>
            База `library.db`, файл пароля `auth-password.txt` и резервные копии
            хранятся рядом с исполняемым файлом. Не удаляйте их.
          </p>
          <p className="muted">
            Полный доступ к резервному копированию, экспорту и импорту — в разделе «Данные».
          </p>
        </div>
      </section>

      <section className="settings-card">
        <span className="settings-icon"><SettingsIcon /></span>
        <div>
          <h2>Пароль доступа</h2>
          <p>
            Чтобы сменить пароль, остановите приложение, измените содержимое
            `auth-password.txt` и запустите его снова. Пробелы по краям обрезаются.
          </p>
          <p className="muted">
            Если задана переменная окружения `INVENTORY_PASSWORD`, она имеет приоритет
            над файлом.
          </p>
        </div>
      </section>

      <section className="settings-card settings-danger">
        <span className="settings-icon"><LogOutIcon /></span>
        <div>
          <h2>Сеанс</h2>
          <p>Завершить текущий сеанс работы с локальной базой.</p>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            <LogOutIcon />
            Выйти
          </button>
        </div>
      </section>
    </div>
  );
}
