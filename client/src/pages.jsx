import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, CATEGORIES, STATUSES } from "./api.js";
import { useAuth } from "./App.jsx";

const slug = (s) => s.toLowerCase().replace(/\s+/g, "-");
const Badge = ({ s }) => <span className={`badge ${slug(s)}`}>{s}</span>;
const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

function AuthForm({ mode }) {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const d = await api(reg ? "/auth/register" : "/auth/login", { method: "POST", body: f });
      login(d); nav(d.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <form className="card auth" onSubmit={submit}>
      <h1>{reg ? "Create your student account" : "Log in to CampusFix"}</h1>
      {reg && <label>Full name<input value={f.name} onChange={set("name")} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set("email")} required /></label>
      <label>Password<input type="password" minLength={6} value={f.password} onChange={set("password")} required /></label>
      {err && <p className="error">{err}</p>}
      <button disabled={busy}>{busy ? "Please wait…" : reg ? "Create account" : "Log in"}</button>
      <p className="muted">{reg ? <>Already registered? <Link to="/login">Log in</Link></> : <>New student? <Link to="/register">Create an account</Link></>}</p>
    </form>
  );
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;

export function StudentDashboard() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ title: "", category: CATEGORIES[0], location: "", description: "" });
  const [err, setErr] = useState(""), [ok, setOk] = useState("");
  const load = useCallback(() => api("/complaints/mine").then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr(""); setOk("");
    try {
      await api("/complaints", { method: "POST", body: f });
      setF({ title: "", category: CATEGORIES[0], location: "", description: "" });
      setOk("Complaint submitted."); load();
    } catch (x) { setErr(x.message); }
  }
  return (
    <div className="grid2">
      <form className="card" onSubmit={submit}>
        <h2>Report an issue</h2>
        <label>Title<input value={f.title} onChange={set("title")} maxLength={120} required /></label>
        <label>Category<select value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Location (block, room)<input value={f.location} onChange={set("location")} required /></label>
        <label>What is wrong?<textarea rows={4} value={f.description} onChange={set("description")} required /></label>
        {err && <p className="error">{err}</p>}{ok && <p className="success">{ok}</p>}
        <button>Submit complaint</button>
      </form>
      <section>
        <h2>My complaints</h2>
        {list.length === 0 && <p className="muted">You haven't reported anything yet. Use the form to submit your first complaint.</p>}
        {list.map((c) => (
          <article className="card item" key={c._id}>
            <div className="row"><h3>{c.title}</h3><Badge s={c.status} /></div>
            <p className="muted small">{c.category} · {c.location} · {fmt(c.createdAt)}</p>
            <p>{c.description}</p>
            {c.resolutionNote && <p className="note"><b>Admin note:</b> {c.resolutionNote}</p>}
          </article>
        ))}
      </section>
    </div>
  );
}

function AdminCard({ c, onSaved, onDeleted }) {
  const [status, setStatus] = useState(c.status);
  const [note, setNote] = useState(c.resolutionNote || "");
  const [msg, setMsg] = useState("");
  async function save() {
    try { const u = await api(`/complaints/${c._id}`, { method: "PATCH", body: { status, resolutionNote: note } }); setMsg("Saved"); onSaved(u); }
    catch (e) { setMsg(e.message); }
  }
  async function del() {
    if (!window.confirm("Delete this complaint permanently?")) return;
    try { await api(`/complaints/${c._id}`, { method: "DELETE" }); onDeleted(c._id); } catch (e) { setMsg(e.message); }
  }
  return (
    <article className="card item">
      <div className="row"><h3>{c.title}</h3><Badge s={c.status} /></div>
      <p className="muted small">{c.category} · {c.location} · {fmt(c.createdAt)} · {c.user?.name} ({c.user?.email})</p>
      <p>{c.description}</p>
      <div className="row wrap">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <input className="grow" placeholder="Resolution note" value={note} onChange={(e) => setNote(e.target.value)} />
        <button onClick={save}>Save</button>
        <button className="danger" onClick={del}>Delete</button>
      </div>
      {msg && <p className="muted small">{msg}</p>}
    </article>
  );
}

export function AdminDashboard() {
  const [list, setList] = useState([]);
  const [stats, setStats] = useState({});
  const [q, setQ] = useState({ search: "", status: "", category: "" });
  const [err, setErr] = useState("");
  const loadStats = () => api("/complaints/stats").then(setStats).catch(() => {});
  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
      api("/complaints" + (p ? `?${p}` : "")).then(setList).catch((e) => setErr(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => { loadStats(); }, []);
  const set = (k) => (e) => setQ({ ...q, [k]: e.target.value });
  return (
    <>
      <div className="stats">
        {["Total", ...STATUSES].map((s) => <div key={s} className={`stat ${slug(s)}`}><strong>{stats[s] ?? 0}</strong><span>{s}</span></div>)}
      </div>
      <div className="card filters">
        <input className="grow" placeholder="Search title, description or location" value={q.search} onChange={set("search")} />
        <select value={q.status} onChange={set("status")}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={q.category} onChange={set("category")}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      {err && <p className="error">{err}</p>}
      {list.length === 0 && <p className="muted">No complaints match these filters.</p>}
      {list.map((c) => (
        <AdminCard key={c._id} c={c}
          onSaved={(u) => { setList((l) => l.map((x) => (x._id === u._id ? u : x))); loadStats(); }}
          onDeleted={(id) => { setList((l) => l.filter((x) => x._id !== id)); loadStats(); }} />
      ))}
    </>
  );
}
