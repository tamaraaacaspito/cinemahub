import React from "react";

/** Tabla genérica: las columnas definen etiquetas y renderizado, y cada fila puede ser interactiva. */
export default function DataTable({
  columns = [],
  data = [],
  keyField = "id",
  emptyMessage = "No hay registros disponibles.",
  onRowClick,
}) {
  return (
    <div className="bg-surface-container rounded-xl overflow-hidden shadow-lg border border-outline-variant/20">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low border-b border-outline-variant/20 font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`py-space-md px-space-md ${col.headerClassName || ""}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          {/* Si no hay registros, se muestra un mensaje en lugar de filas vacías. */}
          <tbody className="divide-y divide-outline-variant/15">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-space-xl text-center text-on-surface-variant font-body-md"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row[keyField]}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors hover:bg-surface-container-high/70 ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-space-md px-space-md font-body-md text-on-surface ${
                        col.cellClassName || ""
                      }`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
