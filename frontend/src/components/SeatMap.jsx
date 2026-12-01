import React from "react";

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "J"];
const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * Mapa de asientos con 4 estados:
 * - disponible: asiento estándar libre
 * - seleccionado: asiento elegido por el usuario
 * - ocupado: asiento ya vendido / bloqueado
 * - vip: fila J (VIP Lounge) disponible
 */
export default function SeatMap({
  occupiedSeats = [],
  selectedSeats = [],
  onToggleSeat,
  vipRows = ["J"],
  compact = false,
}) {
  // El orden importa: un asiento vendido nunca puede aparecer seleccionable ni VIP.
  const getSeatState = (seatId, row) => {
    if (occupiedSeats.includes(seatId)) return "ocupado";
    if (selectedSeats.includes(seatId)) return "seleccionado";
    if (vipRows.includes(row)) return "vip";
    return "disponible";
  };

  const stateClasses = {
    disponible:
      "bg-surface-container-high text-on-surface-variant hover:bg-surface-bright hover:text-on-surface border border-outline-variant/30",
    seleccionado:
      "bg-primary-container text-on-primary-container shadow-[0_0_12px_rgba(229,9,20,0.5)] border border-primary scale-105",
    ocupado:
      "bg-surface-container-lowest text-on-surface-variant/30 cursor-not-allowed border border-transparent",
    vip: "bg-secondary/15 text-secondary hover:bg-secondary/30 border border-secondary/50",
  };

  return (
    <div className="flex flex-col items-center w-full select-none">
      {/* Pantalla curva */}
      <div className="w-full max-w-2xl mb-space-xl flex flex-col items-center">
        <div className="w-4/5 h-2 rounded-full bg-gradient-to-r from-transparent via-primary-container to-transparent shadow-[0_6px_24px_rgba(229,9,20,0.45)]" />
        <span className="mt-space-sm font-label-sm text-label-sm uppercase tracking-[0.25em] text-on-surface-variant">
          Pantalla IMAX
        </span>
      </div>

      {/* Grilla de butacas */}
      <div className="flex flex-col gap-space-sm w-full overflow-x-auto pb-space-sm">
        <div className="flex flex-col gap-space-xs mx-auto">
          {ROWS.map((row) => {
            const isVipRow = vipRows.includes(row);
            return (
              <div
                key={row}
                className={`flex items-center gap-space-sm ${
                  isVipRow ? "mt-space-sm pt-space-sm border-t border-secondary/20" : ""
                }`}
              >
                <span
                  className={`w-6 text-center font-label-sm text-label-sm ${
                    isVipRow ? "text-secondary" : "text-on-surface-variant"
                  }`}
                >
                  {row}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-space-xs">
                  {COLS.map((col) => {
                    const seatId = `${row}${col}`;
                    const state = getSeatState(seatId, row);
                    // El pasillo se representa después de la quinta butaca de cada fila.
                    const hasAisle = col === 5;

                    return (
                      <React.Fragment key={seatId}>
                        <button
                          type="button"
                          disabled={state === "ocupado"}
                          onClick={() => onToggleSeat?.(seatId, isVipRow)}
                          title={`${seatId} (${state.toUpperCase()})`}
                          className={`${
                            compact ? "w-7 h-7 text-[10px]" : "w-8 h-8 sm:w-9 sm:h-9 text-xs"
                          } rounded-t-lg rounded-b-sm font-label-sm transition-all duration-150 flex items-center justify-center ${
                            stateClasses[state]
                          }`}
                        >
                          {state === "ocupado" ? (
                            <span className="material-symbols-outlined text-[14px]">
                              close
                            </span>
                          ) : (
                            col
                          )}
                        </button>
                        {hasAisle && <div className="w-4 sm:w-6" />}
                      </React.Fragment>
                    );
                  })}
                </div>

                <span
                  className={`w-6 text-center font-label-sm text-label-sm ${
                    isVipRow ? "text-secondary" : "text-on-surface-variant"
                  }`}
                >
                  {row}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leyenda de 4 estados */}
      <div className="mt-space-lg flex flex-wrap items-center justify-center gap-space-lg px-space-md py-space-sm rounded-xl bg-surface-container-low border border-outline-variant/20">
        <div className="flex items-center gap-space-xs">
          <span className="w-4 h-4 rounded-t-md rounded-b-sm bg-surface-container-high border border-outline-variant/30" />
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Disponible
          </span>
        </div>
        <div className="flex items-center gap-space-xs">
          <span className="w-4 h-4 rounded-t-md rounded-b-sm bg-primary-container border border-primary" />
          <span className="font-label-sm text-label-sm text-on-surface font-semibold">
            Seleccionado
          </span>
        </div>
        <div className="flex items-center gap-space-xs">
          <span className="w-4 h-4 rounded-t-md rounded-b-sm bg-surface-container-lowest flex items-center justify-center text-[10px] text-on-surface-variant/50">
            ×
          </span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Ocupado
          </span>
        </div>
        <div className="flex items-center gap-space-xs">
          <span className="w-4 h-4 rounded-t-md rounded-b-sm bg-secondary/15 border border-secondary/50" />
          <span className="font-label-sm text-label-sm text-secondary">
            VIP Lounge
          </span>
        </div>
      </div>
    </div>
  );
}
