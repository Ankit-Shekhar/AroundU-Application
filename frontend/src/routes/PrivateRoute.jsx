<<<<<<< HEAD
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";

export default function PrivateRoute({ children }) {
  const { isAuthed, loading } = useAuth();

  if (loading) return <Loader />;
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
}
=======
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";

export default function PrivateRoute({ children }) {
  const { isAuthed, loading } = useAuth();

  if (loading) return <Loader />;
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
