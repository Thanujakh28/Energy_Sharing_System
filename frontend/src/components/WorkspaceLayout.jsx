import { NavLink, useNavigate } from "react-router-dom";
import { FaBolt, FaChartLine, FaHistory, FaLink, FaSignOutAlt, FaUserCircle, FaShieldAlt } from "react-icons/fa";

function WorkspaceLayout({ mode, title, subtitle, children }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const base = mode === "producer" ? "/producer" : "/consumer";
  const accent = mode === "producer" ? "emerald" : "sky";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const nav = [
    { to: `${base}/dashboard`, label: "Overview", icon: FaChartLine },
    { to: `${base}/history`, label: "History", icon: FaHistory },
    { to: `${base}/blockchain`, label: "Blockchain", icon: FaLink },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <button onClick={() => navigate("/workspace")} className="flex items-center gap-3 text-left">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${mode === "producer" ? "bg-emerald-600" : "bg-sky-600"} text-white`}><FaBolt /></span>
            <div><p className="text-sm font-bold tracking-tight">GridShare</p><p className="text-xs text-slate-500">Energy sharing network</p></div>
          </button>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-400">Signed in as</p>
              <p className="text-sm font-semibold text-slate-900">
                {user?.name || user?.email || "User"}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role || "user"}
              </p>
            </div>
            <FaUserCircle className="text-2xl text-slate-300" />
            <button onClick={logout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Sign out"><FaSignOutAlt /></button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 sm:px-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className={`mb-3 rounded-xl bg-${accent}-50 p-4`}>
              <p className={`text-xs font-semibold uppercase tracking-widest text-${accent}-700`}>{mode} workspace</p>
              <p className="mt-1 text-sm text-slate-600">Your energy activity</p>
            </div>
            <nav className="space-y-1">
              {nav.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? (mode === "producer" ? "bg-emerald-600 text-white" : "bg-sky-600 text-white") : "text-slate-600 hover:bg-slate-100"}`}>
                  <Icon />{label}
                </NavLink>
              ))}
              {user?.role === "admin" && <NavLink to="/admin" className="mt-3 flex items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-3 pt-4 text-sm font-medium text-slate-600 hover:text-slate-900"><FaShieldAlt />Admin console</NavLink>}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-6"><p className="text-sm font-medium text-slate-500">{title}</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{subtitle}</h1></div>
          <div className="md:hidden mb-5 flex gap-2 overflow-x-auto pb-1">
            {nav.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({isActive}) => `flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${isActive ? (mode === "producer" ? "bg-emerald-600 text-white" : "bg-sky-600 text-white") : "bg-white border border-slate-200 text-slate-600"}`}><Icon />{label}</NavLink>)}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export default WorkspaceLayout;
