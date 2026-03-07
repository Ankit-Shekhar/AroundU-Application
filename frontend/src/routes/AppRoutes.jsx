
// src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";

import Home from "../pages/Home/Home";
import Dashboard from "../pages/Home/Dashboard"; // new real dashboard
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import OAuthCallback from "../pages/Auth/OAuthCallback";
import LocationPermission from "../pages/Onboarding/LocationPermission";
import GroupList from "../pages/Groups/GroupList";
import CreateGroup from "../pages/Groups/CreateGroup";
import GroupDetails from "../pages/Groups/GroupDetails";
import GroupFeed from "../pages/Groups/GroupFeed";
import GroupChat from "../pages/Chat/GroupChat";
import Profile from "../pages/Profile/Profile";
import CommunityFeed from "../pages/Community/CommunityFeed";
import CommunityChat from "../pages/Community/CommunityChat";
import MyCommunities from "../pages/Community/MyCommunities";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/auth/callback" element={<OAuthCallback />} />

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
        path="/profile"
        element={
          <PrivateRoute>
            <Profile />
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
        path="/communities"
        element={
          <PrivateRoute>
            <MyCommunities />
          </PrivateRoute>
        }
      />

      <Route
        path="/communities/:category"
        element={
          <PrivateRoute>
            <CommunityFeed />
          </PrivateRoute>
        }
      />

      <Route
        path="/communities/:category/chat"
        element={
          <PrivateRoute>
            <CommunityChat />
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
        path="/groups/:groupId/feed"
        element={
          <PrivateRoute>
            <GroupFeed />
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
