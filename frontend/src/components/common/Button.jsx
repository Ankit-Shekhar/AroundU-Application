<<<<<<< HEAD
import React from "react";

export default function Button({ children, ...props }) {
  return (
    <button
      {...props}
      style={{
        padding: "10px 14px",
        borderRadius: 10,
        border: "1px solid #111",
        background: "#111",
        color: "#fff",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
=======
import React from "react";

export default function Button({ children, ...props }) {
  return (
    <button
      {...props}
      style={{
        padding: "10px 14px",
        borderRadius: 10,
        border: "1px solid #111",
        background: "#111",
        color: "#fff",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
