import { Fragment } from "react";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon
} from "./Icons.jsx";

export default function RegistryTable({
  columns,
  rows,
  expandedKey,
  onToggleExpand,
  renderExpanded,
  onEdit,
  onDelete,
  onAddDevice
}) {
  return (
    <div className="table-wrap registry-wrap">
      <table className="registry-table">
        <thead>
          <tr>
            <th className="expand-col" aria-label="Детали" />
            {columns.map((column) => (
              <th key={column.key} className={column.className}>{column.label}</th>
            ))}
            <th className="actions-col">Действия</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const expanded = expandedKey === row.key;
            return (
              <Fragment key={row.key}>
                <tr className={expanded ? "is-expanded" : undefined}>
                  <td className="expand-col">
                    {row.kind === "computer" ? (
                      <button
                        type="button"
                        className="expand-btn"
                        onClick={() => onToggleExpand(row.key)}
                        aria-expanded={expanded}
                        aria-label={expanded ? "Свернуть сведения" : "Показать сведения"}
                        title={expanded ? "Свернуть сведения" : "Показать сведения"}
                      >
                        {expanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                      </button>
                    ) : null}
                  </td>
                  {columns.map((column) => (
                    <td key={column.key} className={column.className}>
                      {column.render(row)}
                    </td>
                  ))}
                  <td>
                    <div className="row-actions">
                      {row.kind === "computer" && onAddDevice ? (
                        <button
                          type="button"
                          className="icon-btn"
                          title="Добавить периферию"
                          aria-label="Добавить периферию"
                          onClick={() => onAddDevice(row.raw)}
                        >
                          <PlusIcon />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="icon-btn"
                        title="Редактировать"
                        aria-label="Редактировать"
                        onClick={() => onEdit(row)}
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Удалить"
                        aria-label="Удалить"
                        onClick={() => onDelete(row)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
                {expanded && renderExpanded ? (
                  <tr className="registry-expanded-row">
                    <td colSpan={columns.length + 2}>{renderExpanded(row)}</td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
