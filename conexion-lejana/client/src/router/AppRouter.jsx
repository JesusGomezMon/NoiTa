import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/layout/Layout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Tasks from "../pages/Tasks";
import Goals from "../pages/Goals";
import Feed from "../pages/Feed";
import Notifications from "../pages/Notifications";
import SurpriseMessages from "../pages/SurpriseMessages";
import Statistics from "../pages/Statistics";
import Badges from "../pages/Badges";
import Profile from "../pages/Profile";

function PrivateRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="goals" element={<Goals />} />
        <Route path="feed" element={<Feed />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="surprises" element={<SurpriseMessages />} />
        <Route path="statistics" element={<Statistics />} />
        <Route path="badges" element={<Badges />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}
