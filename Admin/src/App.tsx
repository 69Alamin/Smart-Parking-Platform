import { FormEvent, useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import {
  Building2, CalendarDays, CarFront, Check, ChevronRight, CircleHelp,
  Download, Grid2X2, LogOut, Menu, Search, ShieldCheck, SlidersHorizontal,
  Users, X, Bell, TrendingUp,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from "recharts";
import { toast, Toaster } from "sonner";
import { printDocument } from "../../driver/src/lib/print";
import { db, saveMockData } from "../../driver/src/mocks/db";

type Manager = { id: string; name: string; location: string; email: string; phone: string; last: string; status: "Active" | "Suspended" };
type Location = { id: string; name: string; area: string; manager: string; capacity: number; occupancy: number; rate: number; status: "Active" | "Maintenance" };
type Driver = { id: string; name: string; phone: string; plate: string; submitted: string; status: "Pending" | "Approved" | "Rejected" };
type Rule = { id: string; name: string; code: string; fine: string; severity: "Low" | "Medium" | "High"; status: "Active" | "Inactive" };
type SpaceStatus = "Available" | "Occupied" | "Blocked";

const initialManagers: Manager[] = [
  { id: "MGR-1024", name: "Nusrat Rahman", location: "Bashundhara City", email: "nusrat.rahman@parkflow.bd", phone: "+880 1712-904311", last: "8 min ago", status: "Active" },
  { id: "MGR-1025", name: "Samiul Haque", location: "Jamuna Future Park", email: "samiul.haque@parkflow.bd", phone: "+880 1819-330482", last: "34 min ago", status: "Active" },
  { id: "MGR-1026", name: "Rafiq Islam", location: "Gulshan Avenue", email: "rafiq.islam@parkflow.bd", phone: "+880 1911-842507", last: "2 days ago", status: "Suspended" },
];
const initialLocations: Location[] = [
  { id: "LOC-001", name: "Bashundhara City Parking", area: "Panthapath, Dhaka", manager: "Nusrat Rahman", capacity: 320, occupancy: 77, rate: 80, status: "Active" },
  { id: "LOC-002", name: "Jamuna Future Park", area: "Bashundhara R/A, Dhaka", manager: "Samiul Haque", capacity: 410, occupancy: 71, rate: 100, status: "Active" },
  { id: "LOC-003", name: "Gulshan Avenue Parking", area: "Gulshan 2, Dhaka", manager: "Rafiq Islam", capacity: 186, occupancy: 0, rate: 120, status: "Maintenance" },
];
const initialDrivers: Driver[] = [
  { id: "DRV-1048", name: "Ayesha Rahman", phone: "+880 1712-445566", plate: "Dhaka Metro GA 34-8291", submitted: "18 Jun 2025", status: "Pending" },
  { id: "DRV-1049", name: "Mehedi Hasan", phone: "+880 1819-224488", plate: "Dhaka Metro GHA 18-2074", submitted: "18 Jun 2025", status: "Pending" },
  { id: "DRV-1050", name: "Nabila Islam", phone: "+880 1911-783420", plate: "Chattogram Metro GA 12-6641", submitted: "17 Jun 2025", status: "Pending" },
  { id: "DRV-1051", name: "Sakib Ahmed", phone: "+880 1677-392810", plate: "Dhaka Metro KA 29-5018", submitted: "17 Jun 2025", status: "Pending" },
];

function useStoredState<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => { const saved = localStorage.getItem(key); if (saved) { try { return JSON.parse(saved) as T; } catch { localStorage.removeItem(key); toast.error(`Saved ${key.replace("parkflow_admin_", "").replaceAll("_", " ")} data was invalid and has been reset`); } } return typeof initial === "function" ? (initial as () => T)() : initial; });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue] as const;
}

function Avatar({ name, small = false }: { name: string; small?: boolean }) {
  const initials = name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  return <span className={small ? "avatar small" : "avatar"}>{initials}</span>;
}
function Badge({ value }: { value: string }) {
  return <span className={`badge ${value.toLowerCase()}`}>{value}</span>;
}
function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}
function Panel({ title, subtitle, children, action, className = "" }: { title?: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><header className="panel-head">{title && <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>} {action}</header>{children}</section>;
}
function StatCard({ icon, label, value, note, tone = "green" }: { icon: React.ReactNode; label: string; value: string | number; note: string; tone?: string }) {
  return <div className="stat-card"><div className="stat-top"><span className={`stat-icon ${tone}`}>{icon}</span><span>{label}</span><b>···</b></div><strong>{value}</strong><small>{note}</small></div>;
}
function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return <label className="search-box"><Search size={17} /><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></label>;
}
function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e => e.stopPropagation()} role="dialog" aria-modal="true"><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>{children}</div></div>;
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email || !password) { toast.error("Enter an email and password"); return; }
    onLogin();
  }
  return <main className="login"><section className="login-art"><div className="login-logo"><span className="logo-mark"><CarFront /></span><strong>Park<em>Flow</em></strong></div><div className="login-copy"><small>SMART PARKING FOR SMARTER CITIES</small><h1>Parking shouldn't<br />slow you down.</h1><p>Manage connected parking facilities, drivers and revenue from one intelligent platform.</p></div><footer>© 2025 ParkFlow Bangladesh</footer></section><section className="login-form"><form onSubmit={submit}><h2>Welcome back</h2><p>Sign in to manage ParkFlow</p><label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@parkflow.bd" /></label><label>Password<div className="password"><input type={show ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" /><button type="button" onClick={() => setShow(v => !v)}>{show ? "Hide" : "Show"}</button></div></label><label className="remember"><input type="checkbox" /> Remember me</label><button className="btn primary" type="submit">Sign in as Admin</button><div className="demo">Use any email and password to continue.</div></form></section></main>;
}

function Layout({ children, title }: { children: React.ReactNode; title: string }) {
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const nav = [
    ["Overview", "/admin", Grid2X2], ["Parking Managers", "/admin/managers", Users], ["Driver Approvals", "/admin/approvals", ShieldCheck],
    ["Parking Locations", "/admin/locations", Building2], ["Parking Spaces", "/admin/spaces", Grid2X2], ["Dynamic Pricing", "/admin/pricing", SlidersHorizontal],
    ["Violation Categories", "/admin/violations", ShieldCheck], ["System Reports", "/admin/reports", CalendarDays],
  ] as const;
  function logout() { localStorage.removeItem("parkflow-auth"); navigate("/", { replace: true }); }
  return <div className="app-shell"><aside className={drawer ? "sidebar open" : "sidebar"}><button className="drawer-close" onClick={() => setDrawer(false)} aria-label="Close menu"><X /></button><div className="brand"><span className="logo-mark"><CarFront /></span><strong>Park<em>Flow</em></strong></div><div className="workspace"><span className="avatar">SA</span><div><small>Admin workspace</small><b>System Admin</b></div><ChevronRight size={16} /></div><nav>{nav.map(([label, route, Icon]) => <NavLink key={route} to={route} end={route === "/admin"} onClick={() => setDrawer(false)}><Icon size={18} /><span>{label}</span></NavLink>)}</nav><div className="sidebar-bottom"><div className="help-box"><span><CircleHelp size={18} /></span><div><b>Need help?</b><small>Our support team is online</small></div></div><button className="logout" onClick={logout}><LogOut size={18} />Log out</button></div></aside>{drawer && <div className="drawer-backdrop" onClick={() => setDrawer(false)} />}<div className="main"><header className="topbar"><button className="menu-btn" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu /></button><div className="top-title"><small>Admin Portal</small><b>{title}</b></div><div className="top-actions"><label className="top-search"><Search size={16} /><input placeholder="Search anything..." onKeyDown={e => { if (e.key === "Enter") { const q = e.currentTarget.value.toLowerCase(); navigate(q.includes("driver") ? "/admin/approvals" : q.includes("space") ? "/admin/spaces" : q.includes("location") ? "/admin/locations" : q.includes("manager") ? "/admin/managers" : "/admin/reports"); } }} /></label><button className="icon-btn bell" aria-label="Notifications" onClick={() => toast.info("You’re all caught up in the admin demo.")}><Bell size={18} /><i /></button><Avatar name="System Admin" small /></div></header><div className="content">{children}</div></div><button className="floating-help" aria-label="Help" onClick={() => toast.info("Demo support: contact support@parkflow.bd or open the Support page.")}><CircleHelp size={22} /></button></div>;
}

function Overview() {
  const navigate = useNavigate();
  const chart = [{ m: "Jul", v: 32 }, { m: "Aug", v: 38 }, { m: "Sep", v: 36 }, { m: "Oct", v: 44 }, { m: "Nov", v: 42 }, { m: "Dec", v: 50 }, { m: "Jan", v: 48 }, { m: "Feb", v: 55 }, { m: "Mar", v: 52 }, { m: "Apr", v: 60 }, { m: "May", v: 64 }, { m: "Jun", v: 68 }];
  return <><PageHeader title="System overview" subtitle="Platform performance across the ParkFlow network." action={<button className="btn secondary" onClick={() => { const opened = printDocument("ParkFlow system overview", [{ label: "Total users", value: "12,482" }, { label: "Parking locations", value: "48" }, { label: "Total spaces", value: "3,846" }, { label: "Reservations", value: "38,940" }, { label: "Monthly revenue", value: "৳4.82M" }, { label: "Average occupancy", value: "68%" }]); if (!opened) toast.error("Allow pop-ups to print or save this report as PDF"); }}><Download size={17} />Export report</button>} /><div className="stats-grid"><StatCard icon={<Users />} label="Total users" value="12,482" note="+8.2% this month" /><StatCard icon={<Building2 />} label="Parking locations" value="48" note="3 pending approval" tone="blue" /><StatCard icon={<Grid2X2 />} label="Total spaces" value="3,846" note="2,231 available" /><StatCard icon={<CalendarDays />} label="Reservations" value="38,940" note="+14.7% this month" tone="amber" /></div><div className="overview-grid"><Panel title="Monthly revenue" subtitle="Revenue across all locations" action={<select className="compact-select"><option>Last 12 months</option></select>} className="revenue-panel"><div className="revenue-value"><strong>৳4.82M</strong><span><TrendingUp size={14} />18.4%</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#19a966" stopOpacity={.28} /><stop offset="95%" stopColor="#19a966" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#edf1f4" vertical={false} /><XAxis dataKey="m" axisLine={false} tickLine={false} /><YAxis hide /><ChartTooltip /><Area type="monotone" dataKey="v" stroke="#19a966" strokeWidth={3} fill="url(#rev)" /></AreaChart></ResponsiveContainer></div></Panel><Panel title="Parking occupancy" subtitle="Average by month" className="donut-panel"><div className="donut"><div className="donut-hole"><strong>68%</strong><small>avg. occupancy</small></div></div><div className="legend"><p><i className="green-dot" />Occupied <b>68%</b></p><p><i className="gray-dot" />Available <b>27%</b></p><p><i className="red-dot" />Blocked <b>5%</b></p></div></Panel></div><Panel title="Parking manager activity" subtitle="Recently added and updated accounts" action={<button className="link-btn" onClick={() => navigate("/admin/managers")}>Manage all →</button>}><table><thead><tr><th>MANAGER</th><th>LOCATION</th><th>ROLE</th><th>STATUS</th></tr></thead><tbody>{initialManagers.slice(0, 3).map(m => <tr key={m.id}><td><div className="person"><Avatar name={m.name} small /><b>{m.name}</b></div></td><td>{m.location}</td><td>Manager</td><td><Badge value={m.status === "Suspended" ? "Pending" : m.status} /></td></tr>)}</tbody></table></Panel></>;
}

function Managers() {
  const [rows, setRows] = useStoredState("parkflow_admin_managers", initialManagers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const visible = rows.filter(r => (filter === "All" || r.status === filter) && `${r.name} ${r.email} ${r.location}`.toLowerCase().includes(search.toLowerCase()));
  function add(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const fd = new FormData(e.currentTarget); const name = String(fd.get("name")); if (!name) return; setRows(v => [...v, { id: `MGR-${String(Date.now()).slice(-6)}`, name, location: String(fd.get("location")), email: String(fd.get("email")), phone: String(fd.get("phone")), last: "Just now", status: "Active" }]); setOpen(false); toast.success("Manager added and invite prepared"); }
  function toggle(id: string) { const manager = rows.find(r => r.id === id); if (!manager) return; setRows(v => v.map(r => r.id === id ? { ...r, status: r.status === "Active" ? "Suspended" : "Active" } : r)); toast.success(`${manager.name} access ${manager.status === "Active" ? "suspended" : "activated"}`); }
  function remove(id: string) { const manager = rows.find(r => r.id === id); if (!manager || !window.confirm(`Remove ${manager.name} from the manager roster?`)) return; setRows(v => v.filter(r => r.id !== id)); toast.success(`${manager.name} removed from the roster`); }
  return <><PageHeader title="Parking managers" subtitle="Manage operator access and location assignments across the ParkFlow network." action={<button className="btn primary" onClick={() => setOpen(true)}>＋ Add parking manager</button>} /><div className="stats-grid three"><StatCard icon={<Users />} label="Total managers" value={rows.length} note="Across all parking locations" /><StatCard icon={<ShieldCheck />} label="Active access" value={rows.filter(r => r.status === "Active").length} note="Can access manager portal" /><StatCard icon={<Building2 />} label="Locations covered" value={new Set(rows.map(r => r.location)).size} note="With assigned managers" tone="blue" /></div><Panel><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search manager, contact, or location..." /><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Active</option><option>Suspended</option></select></div>{visible.length ? <table><thead><tr><th>MANAGER</th><th>LOCATION</th><th>CONTACT</th><th>LAST ACTIVE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visible.map(r => <tr key={r.id}><td><div className="person"><Avatar name={r.name} small /><div><b>{r.name}</b><small>{r.id}</small></div></div></td><td>{r.location}</td><td><b>{r.email}</b><small>{r.phone}</small></td><td>{r.last}</td><td><Badge value={r.status} /></td><td><button className={r.status === "Active" ? "danger-text" : "success-text"} onClick={() => toggle(r.id)}>{r.status === "Active" ? "✕ Suspend" : "✓ Activate"}</button><button className="danger-text" onClick={() => remove(r.id)}>Remove</button></td></tr>)}</tbody></table> : <div className="empty">No managers found</div>}</Panel>{open && <Modal title="Add parking manager" onClose={() => setOpen(false)}><form className="form" onSubmit={add}><label>Full name<input name="name" required /></label><label>Email address<input name="email" type="email" required /></label><label>Phone number<input name="phone" required /></label><label>Location<select name="location"><option>Bashundhara City</option><option>Jamuna Future Park</option><option>Gulshan Avenue</option></select></label><button className="btn primary" type="submit">Send invite</button></form></Modal>}</>;
}

function Approvals() {
  const [rows, setRows] = useStoredState<Driver[]>("parkflow_admin_approvals", () => { try { const saved = JSON.parse(localStorage.getItem("parkflow_driver_accounts") || "[]") as Driver[]; return [...initialDrivers, ...saved]; } catch { toast.error("Could not read locally submitted driver accounts"); return initialDrivers; } });
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Driver | null>(null);
  useEffect(() => { try { const accounts = JSON.parse(localStorage.getItem("parkflow_driver_accounts") || "[]") as Driver[]; setRows(current => { const seen = new Set(current.map(item => item.id)); const newRows = accounts.filter(item => !seen.has(item.id)); return newRows.length ? [...current, ...newRows] : current; }); } catch { toast.error("Could not read locally submitted driver accounts"); } }, [setRows]);
  const visible = rows.filter(r => `${r.name} ${r.id} ${r.phone} ${r.plate}`.toLowerCase().includes(search.toLowerCase()));
  function update(id: string, status: "Approved" | "Rejected") { setRows(v => v.map(r => r.id === id ? { ...r, status } : r)); try { const accounts = JSON.parse(localStorage.getItem("parkflow_driver_accounts") || "[]") as Driver[]; localStorage.setItem("parkflow_driver_accounts", JSON.stringify(accounts.map(r => r.id === id ? { ...r, status } : r))); } catch { toast.error("Driver status changed for this view but could not be saved locally"); } setSelected(null); toast.success(status === "Approved" ? "Driver approved" : "Driver rejected"); }
  return <><PageHeader title="Driver approvals" subtitle="Review identity and vehicle details before granting driver access." action={<div className="awaiting">🕒 {rows.filter(r => r.status === "Pending").length} awaiting review</div>} /><Panel><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search driver, ID, phone, or vehicle..." /></div><table><thead><tr><th>DRIVER</th><th>VEHICLE</th><th>SUBMITTED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{visible.map(r => <tr key={r.id}><td><div className="person"><Avatar name={r.name} small /><div><b>{r.name}</b><small>{r.id} · {r.phone}</small></div></div></td><td>{r.plate}</td><td>{r.submitted}</td><td><Badge value={r.status} /></td><td><div className="actions">{r.status === "Pending" ? <><button className="outline" onClick={() => setSelected(r)}>👁 Review</button><button className="square green" onClick={() => update(r.id, "Approved")} aria-label="Approve">✓</button><button className="square red" onClick={() => update(r.id, "Rejected")} aria-label="Reject">✕</button></> : <span className="muted">Completed</span>}</div></td></tr>)}</tbody></table></Panel>{selected && <div className="sheet-backdrop" onMouseDown={() => setSelected(null)}><aside className="sheet" onMouseDown={e => e.stopPropagation()}><div className="sheet-head"><div><small>DRIVER REVIEW</small><h2>{selected.name}</h2></div><button className="icon-btn" onClick={() => setSelected(null)} aria-label="Close"><X /></button></div><div className="sheet-body"><div className="doc-grid"><div>NID / License<div className="doc-preview">NID</div></div><div>Vehicle document<div className="doc-preview">RC</div></div></div><dl><div><dt>Driver ID</dt><dd>{selected.id}</dd></div><div><dt>Phone</dt><dd>{selected.phone}</dd></div><div><dt>Vehicle</dt><dd>{selected.plate}</dd></div></dl></div><div className="sheet-actions"><button className="btn primary" onClick={() => update(selected.id, "Approved")}><Check />Approve</button><button className="btn danger" onClick={() => update(selected.id, "Rejected")}><X />Reject</button></div></aside></div>}</>;
}

function Locations() {
  const [rows, setRows] = useStoredState("parkflow_admin_locations", initialLocations);
  const [managers] = useStoredState("parkflow_admin_managers", initialManagers);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const visible = rows.filter(r => `${r.name} ${r.area} ${r.manager}`.toLowerCase().includes(search.toLowerCase()));
  function toggle(id: string) { const location = rows.find(r => r.id === id); if (!location) return; const status = location.status === "Active" ? "Maintenance" : "Active"; setRows(v => v.map(r => r.id === id ? { ...r, status } : r)); toast.success(`${location.name} set to ${status.toLowerCase()}`); }
  function add(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const fd = new FormData(e.currentTarget); const id = `LOC-${String(Date.now()).slice(-6)}`; const name = String(fd.get("name")); const area = String(fd.get("area")); const capacity = Number(fd.get("capacity")); const rate = Number(fd.get("rate")); setRows(v => [...v, { id, name, area, manager: String(fd.get("manager")), capacity, occupancy: 0, rate, status: "Active" }]); db.locations.push({ id: `loc-${id.toLowerCase()}`, name, area: area.split(",")[0], address: area, hourlyRate: rate, freeSpaces: capacity, totalSpaces: capacity, distanceKm: 0, features: ["CCTV secured", "OTP access"], imageUrl: "", lat: 23.75, lng: 90.39 }); saveMockData(); setOpen(false); toast.success(`${name} added with ${capacity} available spaces at ৳${rate}/hour`); }
  const active = rows.filter(r => r.status === "Active").length;
  const capacity = rows.reduce((n, r) => n + r.capacity, 0);
  const available = rows.reduce((total, row) => total + Math.round(row.capacity * (100 - row.occupancy) / 100), 0);
  const avg = capacity ? Math.round(rows.reduce((total, row) => total + row.capacity * row.occupancy, 0) / capacity) : 0;
  return <><PageHeader title="Parking locations" subtitle="Manage connected facilities, capacity, pricing, and operating status." action={<button className="btn primary" onClick={() => setOpen(true)}>＋ Add parking location</button>} /><div className="stats-grid three"><StatCard icon={<Building2 />} label="Total locations" value={rows.length} note={`${active} currently active`} tone="blue" /><StatCard icon={<Grid2X2 />} label="Total capacity" value={capacity} note={`${available} spaces available`} /><StatCard icon={<TrendingUp />} label="Network occupancy" value={`${avg}%`} note="Across all connected facilities" tone="amber" /></div><Panel><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search location, area, or manager..." /></div><table><thead><tr><th>LOCATION</th><th>MANAGER</th><th>CAPACITY</th><th>OCCUPANCY</th><th>RATE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visible.map(r => <tr key={r.id}><td><div><b>{r.name}</b><small>{r.id} · {r.area}</small></div></td><td>{r.manager}</td><td>{r.capacity} spaces</td><td><div className="progress-cell"><span><i style={{ width: `${r.occupancy}%` }} /></span><b>{r.occupancy}%</b></div></td><td>৳{r.rate}/hr</td><td><Badge value={r.status} /></td><td><button className={r.status === "Active" ? "danger-text" : "success-text"} onClick={() => toggle(r.id)}>{r.status === "Active" ? "✕ Maintenance" : "✓ Activate"}</button></td></tr>)}</tbody></table></Panel>{open && <Modal title="Add parking location" onClose={() => setOpen(false)}><form className="form" onSubmit={add}><label>Facility name<input name="name" required /></label><label>Area<input name="area" defaultValue="Banani, Dhaka" required /></label><label>Capacity<input name="capacity" type="number" min="1" required /></label><label>Base rate (৳/hr)<input name="rate" type="number" min="1" required /></label><label>Manager<select name="manager">{managers.filter(manager => manager.status === "Active").map(manager => <option key={manager.id}>{manager.name}</option>)}</select></label><button className="btn primary">Add location</button></form></Modal>}</>;
}

function Spaces() {
  const [level, setLevel] = useState("Basement Level 2");
  const [addOpen, setAddOpen] = useState(false);
  const base: SpaceStatus[] = ["Blocked", "Available", "Available", "Occupied", "Available", "Available", "Occupied", "Blocked", "Available", "Occupied", "Available", "Available", "Occupied", "Available", "Blocked", "Occupied", "Available", "Available", "Occupied", "Available", "Available", "Blocked", "Available", "Available", "Occupied", "Available", "Available", "Occupied", "Blocked", "Available", "Occupied", "Available", "Available", "Occupied", "Available", "Blocked", "Occupied", "Available", "Available", "Occupied"];
  const [grids, setGrids] = useStoredState<Record<string, SpaceStatus[]>>("parkflow_admin_spaces", {
    "Basement Level 2": [...base],
    "Basement Level 1": base.map<SpaceStatus>((value, index) => index % 7 === 0 ? "Occupied" : index % 11 === 0 ? "Blocked" : value),
    "Basement Level 3": base.map<SpaceStatus>((_, index) => index % 9 === 0 ? "Blocked" : index % 5 === 0 ? "Occupied" : "Available"),
  });
  const grid = grids[level];
  function changeLevel(value: string) { setLevel(value); }
  function cycle(i: number) { const id = `${String.fromCharCode(65 + Math.floor(i / 10))}${String(i % 10 + 1).padStart(2, "0")}`; const previous = grid[i]; const nextStatus: SpaceStatus = previous === "Available" ? "Blocked" : previous === "Blocked" ? "Occupied" : "Available"; setGrids(v => ({ ...v, [level]: v[level].map((x, j) => j === i ? nextStatus : x) })); const location = db.locations.find(item => item.name === "Bashundhara City Parking"); if (location && previous === "Available") location.freeSpaces = Math.max(0, location.freeSpaces - 1); if (location && previous === "Occupied") location.freeSpaces = Math.min(location.totalSpaces, location.freeSpaces + 1); saveMockData(); toast.success(`Space ${id} changed from ${previous.toLowerCase()} to ${nextStatus.toLowerCase()}`); }
  function addSpace(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const id = `${String.fromCharCode(65 + Math.floor(grid.length / 10))}${String(grid.length % 10 + 1).padStart(2, "0")}`; setGrids(v => ({ ...v, [level]: [...v[level], "Available"] })); const location = db.locations.find(item => item.name === "Bashundhara City Parking"); if (location) { location.totalSpaces += 1; location.freeSpaces += 1; } saveMockData(); setAddOpen(false); toast.success(`Space ${id} added as available on ${level}`); }
  const count = (s: SpaceStatus) => grid.filter(v => v === s).length;
  return <><PageHeader title="Parking space management" subtitle="Click any space to change its current status." action={<button className="btn primary" onClick={() => setAddOpen(true)}>＋ Add space</button>} /><div className="space-tools"><div className="legend-card"><span><i className="available" />Available <b>{count("Available")}</b></span><span><i className="occupied" />Occupied <b>{count("Occupied")}</b></span><span><i className="blocked" />Blocked <b>{count("Blocked")}</b></span></div><select value={level} onChange={e => changeLevel(e.target.value)}><option>Basement Level 1</option><option>Basement Level 2</option><option>Basement Level 3</option></select></div><Panel className="floor-panel"><div className="floor-head"><b>ENTRY →</b><strong>{level.toUpperCase()}</strong><b>← EXIT</b></div><div className="lane">DRIVE LANE</div><div className="space-grid">{grid.map((status, i) => <button key={i} className={`space ${status.toLowerCase()}`} onClick={() => cycle(i)}><CarFront /><b>{String.fromCharCode(65 + Math.floor(i / 10))}{String(i % 10 + 1).padStart(2, "0")}</b><small>{status}</small></button>)}</div><div className="lane">DRIVE LANE</div></Panel>{addOpen && <Modal title={`Add a space · ${level}`} onClose={() => setAddOpen(false)}><form className="form" onSubmit={addSpace}><p>The next space will be added to this floor and start as available.</p><button className="btn primary" type="submit">Add available space</button></form></Modal>}</>;
}

function Pricing() {
  const locations = [
    { name: "Bashundhara City Parking", base: 80 },
    { name: "Jamuna Future Park", base: 100 },
    { name: "Gulshan Avenue Parking", base: 120 },
  ];
  const [selected, setSelected] = useState(locations[0].name);
  const [settings, setSettings] = useStoredState<Record<string, { base: number; peak: number; weekend: number; surge: boolean }>>("parkflow_admin_pricing",
    Object.fromEntries(locations.map(l => [l.name, { base: l.base, peak: 1.5, weekend: 1.2, surge: true }]))
  );
  const s = settings[selected];
  const peak = Math.round(s.base * s.peak);
  const weekend = Math.round(s.base * s.weekend);
  const max = Math.round(s.base * s.peak * s.weekend * (s.surge ? 1.2 : 1));
  function setValue<K extends "base" | "peak" | "weekend" | "surge">(key: K, value: typeof s[K]) { setSettings(v => ({ ...v, [selected]: { ...v[selected], [key]: value } })); }
  return <><PageHeader title="Dynamic pricing" subtitle="Adjust hourly rates based on time, demand, and parking location." action={<button className="btn primary" onClick={() => toast.success("Pricing saved")}><Check />Save pricing</button>} /><div className="pricing-layout"><Panel title="Parking locations" subtitle="Select a location to configure"><div className="location-list">{locations.map(l => <button key={l.name} className={selected === l.name ? "selected" : ""} onClick={() => setSelected(l.name)}><span className="building"><Building2 /></span><div><b>{l.name}</b><small>Base rate · ৳{settings[l.name].base}/hr</small></div><ChevronRight /></button>)}</div></Panel><Panel title={selected} subtitle="Rate configuration" action={<Badge value="Active" />}><div className="pricing-row"><div><b>Base hourly rate</b><small>Standard price outside adjusted periods</small></div><label className="number-unit">৳<input type="number" value={s.base} onChange={e => setValue("base", Number(e.target.value))} /><span>/hr</span></label></div><div className="pricing-row"><div><b>Peak-hour multiplier</b><small>Applied from 8–10 AM and 5–8 PM</small></div><div className="slider"><input type="range" min="1" max="2" step=".1" value={s.peak} onChange={e => setValue("peak", Number(e.target.value))} /><b>{s.peak.toFixed(1)}×</b></div></div><div className="pricing-row"><div><b>Weekend multiplier</b><small>Applied all day on Friday and Saturday</small></div><div className="slider"><input type="range" min="1" max="1.5" step=".05" value={s.weekend} onChange={e => setValue("weekend", Number(e.target.value))} /><b>{s.weekend.toFixed(2)}×</b></div></div><div className="pricing-row"><div><b>Occupancy-based surge</b><small>Increase price by 20% when occupancy exceeds 85%</small></div><button className={s.surge ? "switch on" : "switch"} onClick={() => setValue("surge", !s.surge)} aria-label="Toggle occupancy surge"><i /></button></div><div className="summary-bar"><div><small>STANDARD</small><b>৳{s.base}/hr</b></div><div><small>PEAK HOURS</small><b>৳{peak}/hr</b></div><div><small>WEEKEND</small><b>৳{weekend}/hr</b></div><div><small>MAX. WITH SURGE</small><b>৳{max}/hr</b></div></div></Panel></div></>;
}

function Violations() {
  const [rows, setRows] = useStoredState<Rule[]>("parkflow_admin_violations", [
    { id: "VR-001", name: "Parking without a valid reservation", code: "VR-001", fine: "৳1,000", severity: "Medium", status: "Active" },
    { id: "VR-002", name: "Blocking an entry, exit, or drive lane", code: "VR-002", fine: "৳2,000", severity: "High", status: "Active" },
    { id: "VR-003", name: "Unauthorized use of an accessible space", code: "VR-003", fine: "৳3,000", severity: "High", status: "Active" },
    { id: "VR-004", name: "Remaining beyond the reserved time", code: "VR-004", fine: "৳100/hr", severity: "Low", status: "Active" },
    { id: "VR-005", name: "Parking in a blocked or restricted area", code: "VR-005", fine: "৳1,500", severity: "Medium", status: "Inactive" },
  ]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const visible = rows.filter(r => `${r.name} ${r.code}`.toLowerCase().includes(search.toLowerCase()));
  function toggle(id: string) { const rule = rows.find(r => r.id === id); if (!rule) return; const status = rule.status === "Active" ? "Inactive" : "Active"; setRows(v => v.map(r => r.id === id ? { ...r, status } : r)); toast.success(`${rule.code} ${status.toLowerCase()}`); }
  function add(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const form = new FormData(e.currentTarget); const id = `VR-${String(Date.now()).slice(-6)}`; setRows(v => [...v, { id, name: String(form.get("name")), code: id, fine: `৳${Number(form.get("fine")).toLocaleString("en-BD")}`, severity: String(form.get("severity")) as Rule["severity"], status: "Active" }]); setOpen(false); toast.success("Violation category added and activated"); }
  function remove(rule: Rule) { if (!window.confirm(`Remove violation category "${rule.name}"?`)) return; setRows(v => v.filter(r => r.id !== rule.id)); toast.success(`${rule.code} removed`); }
  return <><PageHeader title="Violation categories" subtitle="Define parking rules and penalties applied across the ParkFlow network." action={<button className="btn primary" onClick={() => setOpen(true)}>＋ Add category</button>} /><Panel><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search rules or codes..." /><div className="rule-chip">{rows.filter(r => r.status === "Active").length} active rules</div></div><table><thead><tr><th>RULE</th><th>CODE</th><th>FINE</th><th>SEVERITY</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visible.map(r => <tr key={r.id}><td><b>{r.name}</b></td><td>{r.code}</td><td><b>{r.fine}</b></td><td><Badge value={r.severity} /></td><td><Badge value={r.status} /></td><td><button className={r.status === "Active" ? "danger-text" : "success-text"} onClick={() => toggle(r.id)}>{r.status === "Active" ? "✕ Disable" : "✓ Enable"}</button><button className="danger-text" onClick={() => remove(r)}>Remove</button></td></tr>)}</tbody></table></Panel>{open && <Modal title="Add violation category" onClose={() => setOpen(false)}><form className="form" onSubmit={add}><label>Violation description<input name="name" required maxLength={100} /></label><label>Fine amount (৳)<input name="fine" type="number" min="1" required /></label><label>Severity<select name="severity"><option>Low</option><option>Medium</option><option>High</option></select></label><button className="btn primary" type="submit">Add category</button></form></Modal>}</>;
}

function Reports() {
  const [period, setPeriod] = useState(() => new Date().toLocaleDateString("en-BD", { month: "long", year: "numeric" }));
  const [search, setSearch] = useState("");
  const current = new Date();
  const periods = [0, 1, 2].map(offset => new Date(current.getFullYear(), current.getMonth() - offset, 1));
  const selectedPeriod = periods.find(date => date.toLocaleDateString("en-BD", { month: "long", year: "numeric" }) === period) || periods[0];
  const start = new Date(selectedPeriod.getFullYear(), selectedPeriod.getMonth(), 1).getTime();
  const end = new Date(selectedPeriod.getFullYear(), selectedPeriod.getMonth() + 1, 1).getTime();
  const monthReservations = db.reservations.filter(item => { const time = new Date(item.startAt).getTime(); return time >= start && time < end; });
  const reports = db.locations.map((location, index) => { const bookings = monthReservations.filter(item => item.locationId === location.id); const revenue = bookings.filter(item => item.status === "Completed").reduce((total, item) => total + item.amount, 0); return { id: `RPT-${selectedPeriod.getFullYear()}${String(selectedPeriod.getMonth() + 1).padStart(2, "0")}-${String(index + 1).padStart(3, "0")}`, name: location.name, reservations: bookings.length, occupancy: Math.round((location.totalSpaces - location.freeSpaces) / location.totalSpaces * 100), revenue, incidents: db.violations.filter(item => item.locationName === location.name).length }; });
  const visible = reports.filter(report => report.name.toLowerCase().includes(search.toLowerCase()));
  const revenue = monthReservations.filter(item => item.status === "Completed").reduce((total, item) => total + item.amount, 0);
  const occupancy = reports.length ? Math.round(reports.reduce((total, item) => total + item.occupancy, 0) / reports.length) : 0;
  const incidents = db.violations.length;
  function download() { const csv = ["Location,Reservations,Occupancy,Revenue,Incidents", ...visible.map(r => `${r.name},${r.reservations},${r.occupancy}%,৳${r.revenue},${r.incidents}`)].join("\n"); const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const a = document.createElement("a"); a.href = url; a.download = `parkflow-${period.replaceAll(" ", "-").toLowerCase()}-report.csv`; a.click(); URL.revokeObjectURL(url); toast.success("CSV report downloaded"); }
  function downloadPdf() { const opened = printDocument(`${period} monthly system report`, [{ label: "Reservations", value: String(monthReservations.length) }, { label: "Average occupancy", value: `${occupancy}%` }, { label: "Gross revenue", value: `৳${revenue.toLocaleString("en-BD")}` }, { label: "Incidents", value: String(incidents) }, ...visible.map(r => ({ label: r.name, value: `${r.reservations.toLocaleString()} reservations · ${r.occupancy}% occupancy · ৳${r.revenue.toLocaleString("en-BD")} revenue · ${r.incidents} incidents` }))]); if (!opened) toast.error("Allow pop-ups to print or save this report as PDF"); }
  return <><PageHeader title="System reports" subtitle="Review platform performance and export an actual report for the selected month." action={<div className="report-actions"><button className="btn secondary" onClick={downloadPdf}><Download />Monthly PDF</button><button className="btn primary" onClick={download}><Download />Download CSV</button></div>} /><Panel className="period-panel"><div><small>REPORTING PERIOD</small><select value={period} onChange={e => setPeriod(e.target.value)}>{periods.map(date => { const label = date.toLocaleDateString("en-BD", { month: "long", year: "numeric" }); return <option key={label}>{label}</option>; })}</select></div><div><small>LAST UPDATED</small><b>{new Date().toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}</b></div><span className="data-complete">✓ Data complete</span></Panel><div className="stats-grid four"><StatCard icon={<CalendarDays />} label="Reservations" value={monthReservations.length.toLocaleString()} note={period} /><StatCard icon={<TrendingUp />} label="Avg. occupancy" value={`${occupancy}%`} note="Across all locations" tone="blue" /><StatCard icon={<SlidersHorizontal />} label="Gross revenue" value={`৳${revenue.toLocaleString("en-BD")}`} note="Completed demo bookings" /><StatCard icon={<ShieldCheck />} label="Incidents" value={incidents} note="Driver reports" tone="red" /></div><Panel title="Location performance" subtitle={`${visible.length} locations included in this export`}><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search reports..." /></div><table><thead><tr><th>REPORT / LOCATION</th><th>RESERVATIONS</th><th>OCCUPANCY</th><th>REVENUE</th><th>INCIDENTS</th></tr></thead><tbody>{visible.map(r => <tr key={r.id}><td><div className="report-name"><span>{r.id}</span><b>{r.name}</b></div></td><td>{r.reservations.toLocaleString()}</td><td>{r.occupancy}%</td><td><b>৳{r.revenue.toLocaleString("en-BD")}</b></td><td><span className={r.incidents >= 4 ? "incident red" : "incident"}>{r.incidents}</span></td></tr>)}</tbody></table></Panel></>;
}

function App() {
  const [auth, setAuth] = useState(() => Boolean(localStorage.getItem("parkflow-auth")));
  function login() { localStorage.setItem("parkflow-auth", "true"); setAuth(true); }
  return <div className="admin-portal">
    <Toaster position="top-right" richColors />
    <Routes>
      <Route path="login" element={auth ? <Navigate to="/admin" /> : <Login onLogin={login} />} />
      <Route path="" element={auth ? <Layout title="System overview"><Overview /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="managers" element={auth ? <Layout title="Parking Managers"><Managers /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="approvals" element={auth ? <Layout title="Driver Approvals"><Approvals /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="locations" element={auth ? <Layout title="Parking Locations"><Locations /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="spaces" element={auth ? <Layout title="Parking Spaces"><Spaces /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="pricing" element={auth ? <Layout title="Dynamic Pricing"><Pricing /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="violations" element={auth ? <Layout title="Violation Categories"><Violations /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="reports" element={auth ? <Layout title="System Reports"><Reports /></Layout> : <Navigate to="/admin/login" />} />
      <Route path="*" element={<Navigate to={auth ? "/admin" : "/admin/login"} replace />} />
    </Routes>
  </div>;
}

export default App;
