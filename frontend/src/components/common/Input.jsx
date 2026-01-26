<<<<<<< HEAD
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
=======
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
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
