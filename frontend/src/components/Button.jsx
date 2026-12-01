import React from "react";

const VARIANTS = {
  primary:
    "bg-primary-container text-on-primary-container hover:opacity-90 shadow-md",
  secondary:
    "bg-secondary-container text-on-secondary-container hover:opacity-90 shadow-md",
  surface:
    "bg-surface-container-high text-on-surface hover:bg-surface-container-highest",
  outline:
    "border border-outline-variant text-on-surface hover:bg-surface-container-high",
  ghost:
    "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high",
  danger:
    "bg-error-container text-on-error-container hover:opacity-90",
};

const SIZES = {
  sm: "px-space-sm py-space-xs text-label-sm rounded-lg",
  md: "px-space-md py-space-sm text-label-lg rounded-xl",
  lg: "px-space-lg py-3 text-label-lg rounded-xl",
};

/** Botón común que acepta las props nativas y aplica estilos por variante y tamaño. */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-space-xs font-label-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
