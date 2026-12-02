import { deviceLabel, formatDate, statusLabel } from "../utils.js";
import { PlusIcon } from "./Icons.jsx";

export default function ComputerDetails({ computer, onAddDevice }) {
  const devices = computer.devices ?? [];
  const specs = [
    ["Процессор", computer.processor],
    ["Видеокарта", computer.graphicsCard],
    ["ОЗУ", computer.ramGb ? `${computer.ramGb} ГБ` : null],
    ["Накопитель", computer.storage],
    ["Материнская плата", computer.motherboard],
    ["Операционная система", computer.operatingSystem],
    ["Ответственный", computer.assignedTo],
    ["Ввод в эксплуатацию", computer.commissionedOn ? formatDate(computer.commissionedOn) : null]
  ];

  return (
    <div className="computer-details">
      <dl className="detail-grid">
        {specs.map(([label, value]) => (
          <div key={label} className="detail-item">
            <dt>{label}</dt>
            <dd>{value || "—"}</dd>
          </div>
        ))}
      </dl>

      <div className="detail-devices">
        <div className="detail-devices-head">
          <div>
            <strong>Периферия: {devices.length}</strong>
            <span>Устройства, привязанные к этому компьютеру</span>
          </div>
          <button type="button" className="link-btn" onClick={() => onAddDevice(computer)}>
            <PlusIcon />
            Добавить периферию
          </button>
        </div>

        {devices.length > 0 ? (
          <div className="chips">
            {devices.map((device) => (
              <span
                key={device.id}
                className={`chip chip-${device.type.toLowerCase()}`}
                title={[
                  `${deviceLabel(device.type)} № ${device.inventoryNumber}`,
                  statusLabel(device.status),
                  device.manufacturer,
                  device.model
                ].filter(Boolean).join(" · ")}
              >
                <span className="chip-type">{deviceLabel(device.type)}</span>
                <span>№ {device.inventoryNumber}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="devices-empty">Периферия не привязана</p>
        )}
      </div>

      {computer.decommissionReason ? (
        <p className="card-notes"><strong>Причина списания:</strong> {computer.decommissionReason}</p>
      ) : null}
      {computer.notes ? <p className="card-notes">{computer.notes}</p> : null}
    </div>
  );
}
