<<<<<<< HEAD
// src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";

import Home from "../pages/Home/Home";
import Dashboard from "../pages/Home/Dashboard"; // new real dashboard
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import LocationPermission from "../pages/Onboarding/LocationPermission";
import GroupList from "../pages/Groups/GroupList";
import CreateGroup from "../pages/Groups/CreateGroup";
import GroupDetails from "../pages/Groups/GroupDetails";
import GroupChat from "../pages/Chat/GroupChat";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/onboarding/location"
        element={
          <PrivateRoute>
            <LocationPermission />
          </PrivateRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/groups"
        element={
          <PrivateRoute>
            <GroupList />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups/create"
        element={
          <PrivateRoute>
            <CreateGroup />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups/:groupId"
        element={
          <PrivateRoute>
            <GroupDetails />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups/:groupId/chat"
        element={
          <PrivateRoute>
            <GroupChat />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
=======
// src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";

import Home from "../pages/Home/Home";
import Dashboard from "../pages/Home/Dashboard"; // new real dashboard
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import LocationPermission from "../pages/Onboarding/LocationPermission";
import GroupList from "../pages/Groups/GroupList";
import CreateGroup from "../pages/Groups/CreateGroup";
import GroupDetails from "../pages/Groups/GroupDetails";
import GroupChat from "../pages/Chat/GroupChat";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/onboarding/location"
        element={
          <PrivateRoute>
            <LocationPermission />
          </PrivateRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/groups"
        element={
          <PrivateRoute>
            <GroupList />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups/create"
        element={
          <PrivateRoute>
            <CreateGroup />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups/:groupId"
        element={
          <PrivateRoute>
            <GroupDetails />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups/:groupId/chat"
        element={
          <PrivateRoute>
            <GroupChat />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
