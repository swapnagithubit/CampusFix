import { createContext, useContext, useEffect, useState } from "react";
import { Routes, Route, Navigate, Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "./api.js";
import { Login, Register, AdminDashboard } from "./pages.jsx";
import CampusFixDashboard from "../components/campusfix-dashboard.tsx";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

function Guard({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const nav = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!localStorage.getItem("token")) return setReady(true);
    api("/auth/me").then((d) => setUser(d.user)).catch(() => localStorage.removeItem("token")).finally(() => setReady(true));
  }, []);
  const login = ({ token, user }) => { localStorage.setItem("token", token); setUser(user); };
  const logout = () => { localStorage.removeItem("token"); setUser(null); nav("/login"); };
  if (location.pathname === "/") return <CampusFixDashboard />;
  if (!ready) return <p className="center muted">Loading…</p>;
  return (
    <AuthCtx.Provider value={{ user, login, logout }}>
      <header className="bar">
        <Link to="/" className="brand">CampusFix</Link>
        {user && <div className="who"><span>{user.name} ({user.role})</span><button className="ghost" onClick={logout}>Log out</button></div>}
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Guard role="student"><CampusFixDashboard /></Guard>} />
          <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </AuthCtx.Provider>
  );
}
