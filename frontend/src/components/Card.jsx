import React from "react";

export default function Card({
  children,
  className = "",
  variant = "default",
  padding = "p-space-lg",
  ...props
}) {
  const variants = {
    default: "bg-surface-container",
    low: "bg-surface-container-low",
    high: "bg-surface-container-high",
    lowest: "bg-surface-container-lowest",
  };

  return (
    <div
      className={`rounded-xl shadow-lg ${variants[variant] || variants.default} ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
