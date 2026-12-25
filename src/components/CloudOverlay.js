"use client";

export default function CloudOverlay({ visible }) {
  if (!visible) return null;

  return (
    <div className="cloud-layer" aria-hidden="true">
      <div className="cloud cloud-1" />
      <div className="cloud cloud-2" />
      <div className="cloud cloud-3" />
    </div>
  );
}
