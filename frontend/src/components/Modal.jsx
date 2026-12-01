import React, { useEffect } from "react";

/** Diálogo controlado por `open`, con cierre por Escape, clic exterior y botón de cerrar. */
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = "max-w-lg",
}) {
  useEffect(() => {
    if (!open) return;
    // El listener solo vive mientras el diálogo está abierto y se limpia al cerrar/desmontar.
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-md p-space-md"
      onClick={onClose}
    >
      {/* Evita que un clic dentro del contenido se propague al fondo y cierre el diálogo. */}
      <div
        className={`w-full ${maxWidth} bg-surface-container rounded-xl shadow-2xl border border-outline-variant/30 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-space-md px-space-lg py-space-md bg-surface-container-low border-b border-outline-variant/20">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              {title}
            </h3>
            {subtitle && (
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div className="p-space-lg max-h-[75vh] overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-space-lg py-space-md bg-surface-container-low border-t border-outline-variant/20 flex items-center justify-end gap-space-sm">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
