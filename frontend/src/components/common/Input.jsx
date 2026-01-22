import React from "react";

export default function Input({ label, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      <div style={{ marginBottom: 6 }}>{label}</div>
      <input
        {...props}
        style={{ width: "100%", padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
      />
    </label>
  );
}
