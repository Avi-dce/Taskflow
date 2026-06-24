import { useState, useEffect, useCallback, createContext, useContext, useRef, useMemo, memo } from "react";

// ─── API ──────────────────────────────────────────────────────────
const BASE = `${process.env.REACT_APP_API_URL}/api`;
const api = async (path, method = "GET", body = null, token = null) => {
  const h = { "Content-Type": "application/json" };
  if (token) h["Authorization"] = `Bearer ${token}`;
  const r = await fetch(`${BASE}${path}`, { method, headers: h, body: body ? JSON.stringify(body) : null });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || "Request failed");
  return d;
};

// ─── Auth Context ─────────────────────────────────────────────────
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

// ─── Theme Context ────────────────────────────────────────────────
const ThemeCtx = createContext("dark");
const useTheme = () => useContext(ThemeCtx);

// ─── Constants ───────────────────────────────────────────────────
const PRIORITY = {
  high:   { label: "🔴 High",   color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  medium: { label: "🟡 Medium", color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  low:    { label: "🟢 Low",    color: "#22c55e", bg: "rgba(34,197,94,0.15)" },
};
const CATS = ["Study","Work","Personal","Fitness","Other"];
const LEVEL_NAMES = ["","Beginner","Learner","Doer","Achiever","Productive","Focused","Expert","Master","Legend","Grandmaster"];

// ─── Icon Component ───────────────────────────────────────────────
const Icon = ({ n, size = 18, c = "" }) => {
  const p = {
    tasks: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h7M14 17.5h7M14 21h4"/></>,
    cal:   <><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></>,
    dash:  <><path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3z"/><circle cx="17" cy="17" r="4"/></>,
    pom:   <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></>,
    habit: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
    kanban:<><rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="14" rx="1"/><rect x="17" y="3" width="5" height="10" rx="1"/></>,
    matrix:<><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M4 4l4 4M16 4l4 4M4 20l4-4M16 20l4-4"/></>,
    game:  <><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></>,
    time:  <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    tmpl:  <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
    review:<><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></>,
    sett:  <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
    plus:  <><path d="M12 5v14M5 12h14"/></>,
    logout:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    check: <><polyline points="20 6 9 17 4 12"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></>,
    edit:  <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    srch:  <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    x:     <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    fire:  <><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></>,
    play:  <><polygon points="5 3 19 12 5 21 5 3"/></>,
    pause: <><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></>,
    skip:  <><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></>,
    star:  <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></>,
    mail:  <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
    chat:  <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></>,
    chart: <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    link:  <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    tg:    <><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></>,
    down:  <><polyline points="8 17 12 21 16 17"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.29"/></>,
    repeat:<><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></>,
    mic:   <><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></>,
    target:<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    user:  <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    trophy:<><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></>,
    export:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    workspace:<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></>,
    chevDown:<><polyline points="6 9 12 15 18 9"/></>,
  };
  return (
    <svg width={n==="tg"?size+2:size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={c}>
      {p[n] || p.tasks}
    </svg>
  );
};

// ─── Theme Styles ─────────────────────────────────────────────────
const T = {
  dark: {
    bg: "#080818", bg2: "rgba(15,15,35,0.95)", bg3: "rgba(15,15,35,0.8)",
    card: "rgba(15,15,35,0.8)", border: "rgba(167,139,250,0.15)",
    text: "#e0e0ff", text2: "#94a3b8", text3: "#6b6b8a",
    accent: "#a78bfa", input: "rgba(255,255,255,0.05)"
  },
  light: {
    bg: "#f0f0ff", bg2: "rgba(255,255,255,0.98)", bg3: "rgba(255,255,255,0.9)",
    card: "rgba(255,255,255,0.9)", border: "rgba(124,58,237,0.2)",
    text: "#1e1e3a", text2: "#4a4a6a", text3: "#8888aa",
    accent: "#7c3aed", input: "rgba(0,0,0,0.04)"
  }
};

// ─── PURE INPUT — no hooks, receives style as prop, never re-renders ────────
function FInp({ label, lStyle, type = "text", iStyle, ...props }) {
  return (
    <div style={{ marginBottom: 12 }}>
      {label && <label style={lStyle}>{label}</label>}
      <input type={type} {...props} style={iStyle} />
    </div>
  );
}

// SettingsSection receives t as prop so it doesn't need useTheme()
function SettingsSection({ title, children, t }) {
  return (
    <div style={{ background: t.card, border: "1px solid " + t.border, borderRadius: 16, padding: 20, marginBottom: 20 }}>
      <div style={{ color: t.accent, fontWeight: 700, fontSize: 14, marginBottom: 16, borderBottom: "1px solid " + t.border, paddingBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}


// ─── Main App ─────────────────────────────────────────────────────
export default function App() {
  const [token, setToken] = useState(localStorage.getItem("tf_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem("tf_theme") || "dark");

  useEffect(() => {
    if (token) {
      api("/auth/me","GET",null,token).then(u => { setUser(u); setTheme(u.theme||"dark"); })
        .catch(() => { localStorage.removeItem("tf_token"); setToken(null); })
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, [token]);

  const login = useCallback((tok, usr) => { localStorage.setItem("tf_token", tok); setToken(tok); setUser(usr); setTheme(usr.theme||"dark"); }, []);
  const logout = useCallback(() => { localStorage.removeItem("tf_token"); setToken(null); setUser(null); }, []);
  const updateUser = useCallback((u) => setUser(u), []);
  const toggleTheme = useCallback(async () => {
    const nt = theme === "dark" ? "light" : "dark";
    setTheme(nt); localStorage.setItem("tf_theme", nt);
    await api("/auth/profile","PUT",{ theme: nt },token).catch(()=>{});
  }, [theme, token]);

  const t = T[theme];

  // useMemo MUST be before any early return (Rules of Hooks)
  const themeValue = useMemo(() => ({ theme, t, toggleTheme }), [theme, t, toggleTheme]);
  const authValue  = useMemo(() => ({ user, token, login, logout, updateUser }), [user, token, login, logout, updateUser]);

  if (loading) return (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background: theme==="dark"?"#080818":"#f0f0ff",color:"#a78bfa",fontFamily:"system-ui" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:48,marginBottom:16 }}>⚡</div>
        <div style={{ fontSize:18,letterSpacing:2 }}>TASKFLOW</div>
      </div>
    </div>
  );

  return (
    <ThemeCtx.Provider value={themeValue}>
      <AuthCtx.Provider value={authValue}>
        {!token ? <AuthScreen /> : <MainApp />}
      </AuthCtx.Provider>
    </ThemeCtx.Provider>
  );
}

// ─── Auth Screen ──────────────────────────────────────────────────
// ─── Auth Screen ──────────────────────────────────────────────────
function AuthScreen() {
  const { login } = useAuth();
  const { t } = useTheme();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const passRef = useRef(null);

  const handle = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const body = mode === "login"
      ? { email: emailRef.current.value, password: passRef.current.value }
      : { name: nameRef.current.value, email: emailRef.current.value, phone: phoneRef.current ? phoneRef.current.value : "", password: passRef.current.value };
    try {
      const d = await api("/auth/" + mode, "POST", body);
      login(d.token, d.user);
    } catch(err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const iStyle = {
    width: "100%", padding: "12px 14px 12px 44px", boxSizing: "border-box",
    background: t.input, border: "1px solid " + t.border, borderRadius: 10,
    color: t.text, fontSize: 14, outline: "none", fontFamily: "inherit"
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: t.bg, fontFamily: "'Segoe UI',system-ui,sans-serif", padding: 20 }}>
      <div style={{ background: t.bg2, border: "1px solid " + t.border, borderRadius: 24, padding: 40, width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>⚡</div>
          <h1 style={{ color: t.accent, margin: 0, fontSize: 28, fontWeight: 800 }}>TaskFlow</h1>
          <p style={{ color: t.text3, margin: "8px 0 0", fontSize: 14 }}>Your productivity command center</p>
        </div>
        <div style={{ display: "flex", background: t.input, borderRadius: 12, padding: 4, marginBottom: 24 }}>
          {["login", "register"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: "10px", border: "none", borderRadius: 8, cursor: "pointer", background: mode === m ? "rgba(167,139,250,0.2)" : "transparent", color: mode === m ? t.accent : t.text3, fontWeight: mode === m ? 600 : 400, fontSize: 14, borderBottom: mode === m ? "2px solid " + t.accent : "2px solid transparent" }}>
              {m === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>
        <form onSubmit={handle}>
          {mode === "register" && (
            <>
              <div style={{ position: "relative", marginBottom: 12 }}>
                <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: t.text3, pointerEvents: "none" }}><Icon n="user" size={16} /></div>
                <input ref={nameRef} placeholder="Full Name" required style={iStyle} />
              </div>
              <div style={{ position: "relative", marginBottom: 12 }}>
                <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: t.text3, pointerEvents: "none" }}><Icon n="tg" size={16} /></div>
                <input ref={phoneRef} placeholder="Phone (optional)" style={iStyle} />
              </div>
            </>
          )}
          <div style={{ position: "relative", marginBottom: 12 }}>
            <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: t.text3, pointerEvents: "none" }}><Icon n="mail" size={16} /></div>
            <input ref={emailRef} type="email" placeholder="Email" required style={iStyle} />
          </div>
          <div style={{ position: "relative", marginBottom: 16 }}>
            <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: t.text3, pointerEvents: "none" }}><Icon n="sett" size={16} /></div>
            <input ref={passRef} type="password" placeholder="Password" required style={iStyle} />
          </div>
          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", color: "#ef4444", fontSize: 13, marginBottom: 16 }}>{error}</div>
          )}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: 14, border: "none", borderRadius: 12, cursor: loading ? "not-allowed" : "pointer", background: loading ? "rgba(167,139,250,0.3)" : "linear-gradient(135deg,#a78bfa,#7c3aed)", color: "white", fontWeight: 700, fontSize: 16 }}>
            {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </form>
      </div>
    </div>
  );
}

function MainApp() {
  const { user, logout } = useAuth();
  const { theme, t, toggleTheme } = useTheme();
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeWS, setActiveWS] = useState(user?.activeWorkspace || null);

  const showToast = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const nav = [
    { id:"dashboard",  label:"Dashboard",     icon:"dash"  },
    { id:"tasks",      label:"Tasks",          icon:"tasks" },
    { id:"kanban",     label:"Kanban Board",   icon:"kanban"},
    { id:"eisenhower", label:"Matrix View",    icon:"matrix"},
    { id:"calendar",   label:"Calendar",       icon:"cal"   },
    { id:"pomodoro",   label:"Pomodoro",       icon:"pom"   },
    { id:"habits",     label:"Habits",         icon:"habit" },
    { id:"timetrack",  label:"Time Tracker",   icon:"time"  },
    { id:"gamification",label:"Level & XP",   icon:"game"  },
    { id:"templates",  label:"Templates",      icon:"tmpl"  },
    { id:"review",     label:"Weekly Review",  icon:"review"},
    { id:"settings",   label:"Settings",       icon:"sett"  },
  ];

  return (
    <div style={{ display:"flex",height:"100vh",background:t.bg,fontFamily:"'Segoe UI',system-ui,sans-serif",overflow:"hidden" }}>
      {/* Sidebar */}
      <aside style={{width:collapsed?64:220,transition:"width 0.3s",flexShrink:0,background:t.bg2,borderRight:`1px solid ${t.border}`,display:"flex",flexDirection:"column",padding:"16px 0",zIndex:100,overflow:"hidden"}}>
        <div style={{padding:"0 12px 16px",display:"flex",alignItems:"center",gap:8,borderBottom:`1px solid ${t.border}`,marginBottom:8}}>
          <span style={{fontSize:22,flexShrink:0}}>⚡</span>
          {!collapsed && <span style={{color:t.accent,fontWeight:800,fontSize:15}}>TaskFlow</span>}
          <button onClick={()=>setCollapsed(!collapsed)} style={{marginLeft:"auto",background:"none",border:"none",color:t.text3,cursor:"pointer",padding:4,borderRadius:6,flexShrink:0}}>
            <Icon n="chevDown" size={14}/>
          </button>
        </div>

        {/* Workspace selector */}
        {!collapsed && user?.workspaces?.length > 0 && (
          <div style={{padding:"0 12px 10px",borderBottom:`1px solid ${t.border}`,marginBottom:8}}>
            <select value={activeWS||""} onChange={async e=>{ setActiveWS(e.target.value||null); await api("/auth/workspace","PUT",{workspaceId:e.target.value||null},user?.token); }}
              style={{width:"100%",padding:"6px 8px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,fontSize:12,outline:"none",fontFamily:"inherit"}}>
              <option value="">🌐 All Workspaces</option>
              {user.workspaces.map(ws=><option key={ws.id||ws._id} value={ws.id||ws._id}>{ws.icon} {ws.name}</option>)}
            </select>
          </div>
        )}

        <div style={{flex:1,overflowY:"auto"}}>
          {nav.map(item=>(
            <button key={item.id} onClick={()=>setPage(item.id)} style={{
              display:"flex",alignItems:"center",gap:10,padding:"10px 12px",margin:"1px 8px",
              border:"none",borderRadius:8,background:page===item.id?`rgba(167,139,250,0.15)`:"transparent",
              color:page===item.id?t.accent:t.text3,cursor:"pointer",fontSize:13,fontWeight:page===item.id?600:400,
              transition:"all 0.2s",textAlign:"left",width:"calc(100% - 16px)",
              borderLeft:page===item.id?`3px solid ${t.accent}`:"3px solid transparent"
            }}>
              <span style={{flexShrink:0}}><Icon n={item.icon} size={16}/></span>
              {!collapsed && item.label}
            </button>
          ))}
        </div>

        <div style={{borderTop:`1px solid ${t.border}`,padding:"12px 8px 0"}}>
          <button onClick={toggleTheme} style={{display:"flex",alignItems:"center",gap:8,padding:"8px",width:"100%",border:"none",borderRadius:8,background:"transparent",color:t.text3,cursor:"pointer",fontSize:12,marginBottom:4}}>
            <span>{theme==="dark"?"☀️":"🌙"}</span>
            {!collapsed && (theme==="dark"?"Light Mode":"Dark Mode")}
          </button>
          {!collapsed && (
            <div style={{padding:"6px 4px",marginBottom:6}}>
              <div style={{color:t.text,fontSize:12,fontWeight:600}}>{user?.name}</div>
              <div style={{color:t.text3,fontSize:11,display:"flex",alignItems:"center",gap:4,marginTop:2}}>
                <Icon n="fire" size={11}/>{user?.streak||0} day streak · Lv.{user?.level||1}
              </div>
              {/* XP bar */}
              <div style={{background:t.input,borderRadius:4,height:4,marginTop:4,overflow:"hidden"}}>
                <div style={{height:"100%",background:"linear-gradient(90deg,#a78bfa,#7c3aed)",width:`${((user?.xp||0)/((user?.level||1)*100))*100}%`,borderRadius:4}}/>
              </div>
            </div>
          )}
          <button onClick={logout} style={{display:"flex",alignItems:"center",gap:8,padding:"8px",width:"100%",border:"none",borderRadius:8,background:"transparent",color:"#ef4444",cursor:"pointer",fontSize:12}}>
            <Icon n="logout" size={15}/>{!collapsed && "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{flex:1,overflow:"auto",background:t.bg}}>
        {page==="dashboard"    && <Dashboard showToast={showToast}/>}
        {page==="tasks"        && <TasksPage showToast={showToast} workspace={activeWS}/>}
        {page==="kanban"       && <KanbanPage showToast={showToast} workspace={activeWS}/>}
        {page==="eisenhower"   && <EisenhowerPage/>}
        {page==="calendar"     && <CalendarPage/>}
        {page==="pomodoro"     && <PomodoroPage showToast={showToast}/>}
        {page==="habits"       && <HabitsPage showToast={showToast}/>}
        {page==="timetrack"    && <TimeTrackPage/>}
        {page==="gamification" && <GamificationPage/>}
        {page==="templates"    && <TemplatesPage showToast={showToast}/>}
        {page==="review"       && <WeeklyReviewPage/>}
        {page==="settings"     && <SettingsPage showToast={showToast}/>}
      </main>

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed",bottom:24,right:24,background:toast.type==="error"?"rgba(239,68,68,0.9)":"rgba(34,197,94,0.9)",color:"white",padding:"12px 20px",borderRadius:12,fontSize:14,fontWeight:600,zIndex:9999,backdropFilter:"blur(10px)",boxShadow:"0 4px 20px rgba(0,0,0,0.3)"}}>
          {toast.type==="error"?"❌":"✅"} {toast.msg}
        </div>
      )}
    </div>
  );
}

// ─── Shared UI Components ─────────────────────────────────────────
function PageHeader({ title, subtitle, action }) {
  const { t } = useTheme();
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24,flexWrap:"wrap",gap:12}}>
      <div>
        <h1 style={{color:t.text,margin:0,fontSize:22,fontWeight:800}}>{title}</h1>
        {subtitle && <p style={{color:t.text3,margin:"4px 0 0",fontSize:13}}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Btn({ onClick, children, variant="primary", size="md", disabled=false, style={} }) {
  const { t } = useTheme();
  const base = { border:"none",borderRadius:10,cursor:disabled?"not-allowed":"pointer",fontWeight:600,display:"flex",alignItems:"center",gap:8,transition:"all 0.2s",opacity:disabled?0.5:1,...style };
  const s = size==="sm"?{padding:"6px 12px",fontSize:12}:{padding:"10px 20px",fontSize:14};
  const v = variant==="primary"
    ? {background:"linear-gradient(135deg,#a78bfa,#7c3aed)",color:"white"}
    : variant==="danger"
    ? {background:"rgba(239,68,68,0.1)",color:"#ef4444",border:"1px solid rgba(239,68,68,0.3)"}
    : {background:t.input,color:t.text2,border:`1px solid ${t.border}`};
  return <button onClick={onClick} disabled={disabled} style={{...base,...s,...v}}>{children}</button>;
}

function Card({ children, style={} }) {
  const { t } = useTheme();
  return <div style={{background:t.card,border:`1px solid ${t.border}`,borderRadius:16,padding:20,...style}}>{children}</div>;
}

function StatCard({ label, value, icon, color, sub }) {
  const { t } = useTheme();
  return (
    <Card style={{flex:1,minWidth:120}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <span style={{color,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:0.8}}>{label}</span>
        <span style={{color,opacity:0.7}}><Icon n={icon} size={15}/></span>
      </div>
      <div style={{color:t.text,fontSize:28,fontWeight:800}}>{value??"-"}</div>
      {sub && <div style={{color:t.text3,fontSize:11,marginTop:3}}>{sub}</div>}
    </Card>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────
function Dashboard({ showToast }) {
  const { token, user } = useAuth();
  const { t } = useTheme();
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [weeklyReport, setWeeklyReport] = useState(null);

  useEffect(() => {
    Promise.all([
      api("/dashboard/stats","GET",null,token),
      api("/dashboard/weekly-chart","GET",null,token),
      api("/dashboard/overdue-patterns","GET",null,token),
      api("/dashboard/achievements","GET",null,token),
      api("/dashboard/weekly-report","GET",null,token),
    ]).then(([s,w,p,a,wr]) => { setStats(s); setWeekly(w); setPatterns(p); setAchievements(a); setWeeklyReport(wr); })
    .catch(()=>{});
  }, [token]);

  const maxBar = Math.max(...weekly.map(d=>d.completed),1);
  const hr = new Date().getHours();
  const greet = hr<12?"Good Morning ☀️":hr<17?"Good Afternoon ⛅":"Good Evening 🌙";
  const levelName = LEVEL_NAMES[Math.min(user?.level||1, LEVEL_NAMES.length-1)];

  return (
    <div style={{padding:28,maxWidth:1100}}>
      <div style={{marginBottom:24}}>
        <h1 style={{color:t.text,margin:0,fontSize:24,fontWeight:800}}>{greet}, {user?.name?.split(" ")[0]}! 👋</h1>
        <p style={{color:t.text3,margin:"4px 0 0",fontSize:13}}>{new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}</p>
      </div>

      {/* XP / Level Banner */}
      <Card style={{marginBottom:20,background:`linear-gradient(135deg,rgba(124,58,237,0.15),rgba(167,139,250,0.1))`}}>
        <div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
          <div style={{fontSize:40}}>⚡</div>
          <div style={{flex:1}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
              <span style={{color:t.accent,fontWeight:700,fontSize:15}}>Level {user?.level||1} — {levelName}</span>
              <span style={{color:t.text3,fontSize:12}}>{user?.xp||0} / {(user?.level||1)*100} XP</span>
            </div>
            <div style={{background:t.input,borderRadius:6,height:10,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:6,background:"linear-gradient(90deg,#a78bfa,#7c3aed)",width:`${((user?.xp||0)/((user?.level||1)*100))*100}%`,transition:"width 0.8s"}}/>
            </div>
          </div>
          {(user?.streak||0)>0 && (
            <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(251,146,60,0.1)",border:"1px solid rgba(251,146,60,0.3)",borderRadius:10,padding:"8px 16px"}}>
              <span style={{fontSize:20}}>🔥</span>
              <div>
                <div style={{color:"#fb923c",fontWeight:700,fontSize:14}}>{user.streak} Day Streak!</div>
                <div style={{color:t.text3,fontSize:11}}>Best: {user.longestStreak} days</div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Stat Cards */}
      {stats && (
        <div style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:20}}>
          <StatCard label="Total" value={stats.totalTasks} icon="tasks" color="#a78bfa"/>
          <StatCard label="Completed" value={stats.completedTasks} icon="check" color="#22c55e" sub={`${stats.completionRate}% rate`}/>
          <StatCard label="Pending" value={stats.pendingTasks} icon="fire" color="#f59e0b"/>
          <StatCard label="Overdue" value={stats.overdueTasks} icon="target" color="#ef4444"/>
          <StatCard label="Score" value={`${stats.productivityScore}/100`} icon="star" color="#3b82f6" sub="Today's productivity"/>
        </div>
      )}

      {/* Today Progress */}
      {stats && (
        <Card style={{marginBottom:20}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{color:t.accent,fontWeight:600,fontSize:14}}>Today's Progress</span>
            <span style={{color:t.text,fontWeight:700}}>{stats.todayRate}%</span>
          </div>
          <div style={{background:t.input,borderRadius:8,height:14,overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:8,background:"linear-gradient(90deg,#a78bfa,#22c55e)",width:`${stats.todayRate}%`,transition:"width 1s"}}/>
          </div>
          <div style={{color:t.text3,fontSize:12,marginTop:6}}>{stats.todayCompleted} of {stats.todayTotal} tasks completed today · {stats.pomodoroToday} 🍅 sessions</div>
        </Card>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
        {/* Weekly Bar Chart */}
        <Card>
          <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:16}}>📊 Weekly Completion</div>
          <div style={{display:"flex",alignItems:"flex-end",gap:8,height:100}}>
            {weekly.map((d,i)=>(
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{width:"100%",background:t.input,borderRadius:"4px 4px 0 0",height:80,display:"flex",alignItems:"flex-end",overflow:"hidden"}}>
                  <div style={{width:"100%",background:"linear-gradient(180deg,#a78bfa,#7c3aed)",borderRadius:"4px 4px 0 0",height:`${(d.completed/maxBar)*100}%`,minHeight:d.completed>0?4:0,transition:"height 0.5s"}}/>
                </div>
                <span style={{color:t.text3,fontSize:10}}>{d.day}</span>
                <span style={{color:t.accent,fontSize:10,fontWeight:600}}>{d.completed}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Weekly Report */}
        {weeklyReport && (
          <Card>
            <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:16}}>📋 Weekly Report</div>
            <div style={{display:"flex",justifyContent:"space-around",textAlign:"center"}}>
              <div>
                <div style={{color:t.text,fontSize:28,fontWeight:800}}>{weeklyReport.thisWeekCompleted}</div>
                <div style={{color:t.text3,fontSize:11}}>This Week</div>
              </div>
              <div>
                <div style={{color:t.text3,fontSize:28,fontWeight:800}}>{weeklyReport.lastWeekCompleted}</div>
                <div style={{color:t.text3,fontSize:11}}>Last Week</div>
              </div>
              <div>
                <div style={{color:weeklyReport.improvement>=0?"#22c55e":"#ef4444",fontSize:28,fontWeight:800}}>
                  {weeklyReport.improvement>=0?"+":""}{weeklyReport.improvement}%
                </div>
                <div style={{color:t.text3,fontSize:11}}>Change</div>
              </div>
            </div>
            <div style={{color:t.text3,fontSize:12,marginTop:12,textAlign:"center"}}>
              🍅 {Math.round(weeklyReport.focusMinutesThisWeek/60*10)/10}h focus time this week
            </div>
            {weeklyReport.weeklyGoal && (
              <div style={{marginTop:12}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:t.text2,marginBottom:4}}>
                  <span>Weekly Goal</span>
                  <span>{weeklyReport.weeklyGoal.completed}/{weeklyReport.weeklyGoal.target}</span>
                </div>
                <div style={{background:t.input,borderRadius:6,height:8,overflow:"hidden"}}>
                  <div style={{height:"100%",background:weeklyReport.weeklyGoal.achieved?"#22c55e":"#a78bfa",width:`${Math.min((weeklyReport.weeklyGoal.completed/weeklyReport.weeklyGoal.target)*100,100)}%`,borderRadius:6}}/>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Overdue Patterns */}
      {patterns.length > 0 && (
        <Card style={{marginBottom:20}}>
          <div style={{color:"#ef4444",fontWeight:600,fontSize:14,marginBottom:12}}>⚠️ Overdue Patterns</div>
          {patterns.map((p,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
              <span style={{color:t.text2,fontSize:13,width:80}}>{p.category}</span>
              <div style={{flex:1,background:t.input,borderRadius:6,height:10,overflow:"hidden"}}>
                <div style={{height:"100%",background:"rgba(239,68,68,0.6)",width:`${p.percentage}%`,borderRadius:6}}/>
              </div>
              <span style={{color:"#ef4444",fontSize:12,fontWeight:600,width:40}}>{p.percentage}%</span>
            </div>
          ))}
        </Card>
      )}

      {/* Recent Achievements */}
      {achievements.filter(a=>a.unlocked).length > 0 && (
        <Card>
          <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:14}}>🏆 Achievements</div>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            {achievements.filter(a=>a.unlocked).map(a=>(
              <div key={a.id} style={{background:t.input,border:`1px solid ${t.border}`,borderRadius:12,padding:"10px 14px",textAlign:"center",minWidth:80}}>
                <div style={{fontSize:24}}>{a.icon}</div>
                <div style={{color:t.text,fontSize:11,fontWeight:600,marginTop:4}}>{a.name}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── Tasks Page ───────────────────────────────────────────────────
function TasksPage({ showToast, workspace }) {
  const { token } = useAuth();
  const { t } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState({ category:"All", priority:"All", completed:"all", search:"", status:"All" });
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nlInput, setNlInput] = useState("");
  const [listening, setListening] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (filter.category !== "All") p.append("category", filter.category);
    if (filter.priority !== "All") p.append("priority", filter.priority);
    if (filter.completed !== "all") p.append("completed", filter.completed === "done");
    if (filter.search) p.append("search", filter.search);
    if (filter.status !== "All") p.append("status", filter.status);
    if (workspace) p.append("workspace", workspace);
    try {
      const d = await api(`/tasks?${p}`, "GET", null, token);
      setTasks(d);
    } catch(e) { showToast(e.message,"error"); }
    finally { setLoading(false); }
  }, [token, filter, workspace]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Natural language parse using chrono-node-like simple parser
  const parseNL = (text) => {
    const lower = text.toLowerCase();
    let priority = "medium";
    if (lower.includes("urgent") || lower.includes("high priority") || lower.includes("important")) priority = "high";
    else if (lower.includes("low priority") || lower.includes("whenever")) priority = "low";

    let category = "Personal";
    if (lower.includes("study") || lower.includes("homework") || lower.includes("learn")) category = "Study";
    else if (lower.includes("work") || lower.includes("meeting") || lower.includes("office") || lower.includes("client")) category = "Work";
    else if (lower.includes("gym") || lower.includes("workout") || lower.includes("exercise") || lower.includes("run")) category = "Fitness";

    // Simple date parsing
    let dueDate = null;
    const now = new Date();
    if (lower.includes("tomorrow")) { const d = new Date(now); d.setDate(d.getDate()+1); d.setHours(9,0,0,0); dueDate = d.toISOString().slice(0,16); }
    else if (lower.includes("today")) { const d = new Date(now); d.setHours(23,59,0,0); dueDate = d.toISOString().slice(0,16); }
    else if (lower.includes("next week")) { const d = new Date(now); d.setDate(d.getDate()+7); d.setHours(9,0,0,0); dueDate = d.toISOString().slice(0,16); }
    else if (lower.includes("monday")) { const d = new Date(now); d.setDate(d.getDate()+(1+(7-d.getDay()))%7); d.setHours(9,0,0,0); dueDate = d.toISOString().slice(0,16); }
    else if (lower.includes("friday")) { const d = new Date(now); d.setDate(d.getDate()+(5+(7-d.getDay()))%7); d.setHours(9,0,0,0); dueDate = d.toISOString().slice(0,16); }

    // Time parsing
    const timeMatch = text.match(/at (\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (timeMatch && dueDate) {
      let h = parseInt(timeMatch[1]);
      const m = parseInt(timeMatch[2]||"0");
      const ampm = timeMatch[3]?.toLowerCase();
      if (ampm==="pm" && h<12) h+=12;
      if (ampm==="am" && h===12) h=0;
      const d = new Date(dueDate); d.setHours(h,m,0,0);
      dueDate = d.toISOString().slice(0,16);
    }

    // Clean title
    let title = text
      .replace(/\b(tomorrow|today|next week|monday|friday|tuesday|wednesday|thursday|saturday|sunday)\b/gi,"")
      .replace(/\bat \d{1,2}(?::\d{2})?\s*(?:am|pm)?\b/gi,"")
      .replace(/\b(urgent|high priority|low priority|important|whenever)\b/gi,"")
      .replace(/\b(study|work|gym|workout|exercise|fitness)\b/gi,"")
      .replace(/\s+/g," ").trim();
    if (!title) title = text.trim();

    return { title, priority, category, dueDate };
  };

  const handleNL = async () => {
    if (!nlInput.trim()) return;
    const parsed = parseNL(nlInput);
    try {
      await api("/tasks","POST",parsed,token);
      setNlInput("");
      fetchTasks();
      showToast("Task created from natural language!");
    } catch(e) { showToast(e.message,"error"); }
  };

  // Voice input
  const startVoice = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      showToast("Voice not supported in this browser","error"); return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.lang = "en-US"; r.interimResults = false;
    setListening(true);
    r.onresult = e => { setNlInput(e.results[0][0].transcript); setListening(false); };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    r.start();
  };

  const toggleComplete = useCallback(async (task) => {
    try {
      await api(`/tasks/${task._id}`,"PUT",{completed:!task.completed},token);
      fetchTasks();
      if (!task.completed) showToast("Task completed! XP earned 🎉");
    } catch(e) { showToast(e.message,"error"); }
  }, [token, fetchTasks]);

  const deleteTask = useCallback(async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try { await api(`/tasks/${id}`,"DELETE",null,token); fetchTasks(); showToast("Task deleted"); }
    catch(e) { showToast(e.message,"error"); }
  }, [token, fetchTasks]);

  const grouped = {
    high:   tasks.filter(t=>t.priority==="high"&&!t.completed),
    medium: tasks.filter(t=>t.priority==="medium"&&!t.completed),
    low:    tasks.filter(t=>t.priority==="low"&&!t.completed),
    done:   tasks.filter(t=>t.completed),
  };

  return (
    <div style={{padding:28}}>
      <PageHeader
        title="My Tasks"
        subtitle={`${tasks.filter(t=>!t.completed).length} pending`}
        action={<Btn onClick={()=>{setEditTask(null);setShowForm(true);}}><Icon n="plus" size={16}/>Add Task</Btn>}
      />

      {/* Natural Language Input */}
      <Card style={{marginBottom:20,background:"rgba(167,139,250,0.05)"}}>
        <div style={{color:t.accent,fontSize:12,fontWeight:600,marginBottom:8}}>✨ Natural Language Input</div>
        <div style={{display:"flex",gap:8}}>
          <input
            placeholder='Try: "Call dentist tomorrow at 3pm, high priority" or "Gym workout friday morning"'
            value={nlInput} onChange={e=>setNlInput(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleNL()}
            style={{flex:1,padding:"10px 14px",background:t.input,border:`1px solid ${t.border}`,borderRadius:10,color:t.text,fontSize:13,outline:"none",fontFamily:"inherit"}}
          />
          <Btn onClick={startVoice} variant="secondary" style={{padding:"10px 14px"}}><Icon n="mic" size={16}/>{listening?"Listening...":""}</Btn>
          <Btn onClick={handleNL}><Icon n="plus" size={16}/>Add</Btn>
        </div>
        <div style={{color:t.text3,fontSize:11,marginTop:6}}>Parses priority, category, date/time automatically from plain text.</div>
      </Card>

      {/* Filters */}
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:20}}>
        <div style={{position:"relative",flex:1,minWidth:160}}>
          <div style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:t.text3}}><Icon n="srch" size={14}/></div>
          <input placeholder="Search tasks..." value={filter.search} onChange={e=>setFilter(p=>({...p,search:e.target.value}))}
            style={{width:"100%",boxSizing:"border-box",padding:"9px 12px 9px 34px",background:t.input,border:`1px solid ${t.border}`,borderRadius:10,color:t.text,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
        </div>
        {[["category",["All",...CATS]],["priority",["All","high","medium","low"]],["completed",["all","pending","done"]],["status",["All","todo","inprogress","done"]]].map(([k,opts])=>(
          <select key={k} value={filter[k]} onChange={e=>setFilter(p=>({...p,[k]:e.target.value}))}
            style={{padding:"9px 10px",background:t.input,border:`1px solid ${t.border}`,borderRadius:10,color:t.text,fontSize:13,cursor:"pointer",outline:"none",fontFamily:"inherit"}}>
            {opts.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
        ))}
      </div>

      {loading
        ? <div style={{textAlign:"center",color:t.text3,padding:40}}>Loading...</div>
        : (
          <div style={{display:"flex",flexDirection:"column",gap:20}}>
            {[["high","🔴 High Priority"],["medium","🟡 Medium Priority"],["low","🟢 Low Priority"]].map(([pri,label])=>
              grouped[pri].length>0 && (
                <TaskGroup key={pri} label={label} tasks={grouped[pri]} onToggle={toggleComplete}
                  onEdit={task=>{setEditTask(task);setShowForm(true);}} onDelete={deleteTask} onRefresh={fetchTasks} token={token}/>
              )
            )}
            {grouped.done.length>0 && (
              <TaskGroup label="✅ Completed" tasks={grouped.done} onToggle={toggleComplete}
                onEdit={task=>{setEditTask(task);setShowForm(true);}} onDelete={deleteTask} onRefresh={fetchTasks} token={token}/>
            )}
            {tasks.length===0 && (
              <div style={{textAlign:"center",padding:"60px 20px"}}>
                <div style={{fontSize:48,marginBottom:12}}>📋</div>
                <div style={{color:t.text3}}>No tasks yet. Add your first task!</div>
              </div>
            )}
          </div>
        )
      }

      {showForm && <TaskModal task={editTask} token={token} onClose={()=>{setShowForm(false);setEditTask(null);}} onSave={()=>{fetchTasks();showToast(editTask?"Task updated!":"Task created!");}}/>}
    </div>
  );
}

const TaskGroup = memo(function TaskGroup({ label, tasks, onToggle, onEdit, onDelete, onRefresh, token }) {
  const { t } = useTheme();
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button onClick={()=>setOpen(!open)} style={{display:"flex",alignItems:"center",gap:8,background:"none",border:"none",color:t.accent,fontSize:12,fontWeight:700,cursor:"pointer",marginBottom:8,padding:"2px 0",textTransform:"uppercase",letterSpacing:0.8}}>
        <span style={{display:"inline-block",transform:open?"rotate(0)":"rotate(-90deg)",transition:"transform 0.2s"}}>▼</span>
        {label} ({tasks.length})
      </button>
      {open && <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {tasks.map(task=><TaskCard key={task._id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onRefresh={onRefresh} token={token}/>)}
      </div>}
    </div>
  );
});

const TaskCard = memo(function TaskCard({ task, onToggle, onEdit, onDelete, onRefresh, token }) {
  const { t } = useTheme();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [timerRunning, setTimerRunning] = useState(!!task.activeTimerStart);
  const [elapsed, setElapsed] = useState(0);

  const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
  const p = PRIORITY[task.priority] || PRIORITY.low;

  // Live timer
  useEffect(() => {
    if (!task.activeTimerStart) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now()-new Date(task.activeTimerStart).getTime())/60000));
    }, 10000);
    return () => clearInterval(interval);
  }, [task.activeTimerStart]);

  const toggleTimer = async () => {
    try {
      if (task.activeTimerStart) {
        await api(`/tasks/${task._id}/timer/stop`,"POST",null,token);
        setTimerRunning(false);
      } else {
        await api(`/tasks/${task._id}/timer/start`,"POST",null,token);
        setTimerRunning(true);
      }
      onRefresh();
    } catch(e) { console.error(e); }
  };

  const toggleSubtask = async (sid) => {
    await api(`/tasks/${task._id}/subtask/${sid}`,"PUT",{},token);
    onRefresh();
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    await api(`/tasks/${task._id}/comment`,"POST",{text:comment},token);
    setComment(""); onRefresh();
  };

  const doneSubtasks = task.subtasks?.filter(s=>s.completed).length || 0;
  const totalSubs = task.subtasks?.length || 0;

  return (
    <Card style={{borderLeft:`3px solid ${task.completed?"#22c55e":p.color}`,opacity:task.completed?0.7:1}}>
      <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
        {/* Checkbox */}
        <button onClick={()=>onToggle(task)} style={{width:22,height:22,borderRadius:6,flexShrink:0,cursor:"pointer",border:`2px solid ${task.completed?"#22c55e":p.color}`,background:task.completed?"#22c55e":"transparent",display:"flex",alignItems:"center",justifyContent:"center",marginTop:2}}>
          {task.completed && <Icon n="check" size={11}/>}
        </button>

        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
            <span style={{color:task.completed?t.text3:t.text,fontWeight:600,fontSize:14,textDecoration:task.completed?"line-through":"none"}}>{task.title}</span>
            {isOverdue && <span style={{background:"rgba(239,68,68,0.15)",color:"#ef4444",fontSize:10,padding:"1px 7px",borderRadius:20,fontWeight:600}}>OVERDUE</span>}
            {task.recurring && <span style={{background:"rgba(167,139,250,0.1)",color:"#a78bfa",fontSize:10,padding:"1px 7px",borderRadius:20}}>🔁{task.recurringType}</span>}
            {task.status==="inprogress" && <span style={{background:"rgba(59,130,246,0.15)",color:"#3b82f6",fontSize:10,padding:"1px 7px",borderRadius:20}}>In Progress</span>}
            {task.activeTimerStart && <span style={{background:"rgba(34,197,94,0.15)",color:"#22c55e",fontSize:10,padding:"1px 7px",borderRadius:20}}>⏱ {elapsed}m</span>}
          </div>

          {task.description && <p style={{color:t.text3,fontSize:12,margin:"4px 0 0",lineHeight:1.5}}>{task.description}</p>}

          <div style={{display:"flex",gap:8,marginTop:6,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{background:t.input,color:t.text2,fontSize:11,padding:"2px 8px",borderRadius:20}}>📁{task.category}</span>
            {task.dueDate && <span style={{color:isOverdue?"#ef4444":t.text3,fontSize:11}}>📅{new Date(task.dueDate).toLocaleDateString("en",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}</span>}
            {totalSubs>0 && <span style={{color:t.text3,fontSize:11}}>✓{doneSubtasks}/{totalSubs}</span>}
            {task.totalTimeMinutes>0 && <span style={{color:t.text3,fontSize:11}}>⏱{task.totalTimeMinutes}m</span>}
            {task.comments?.length>0 && <span style={{color:t.text3,fontSize:11}}>💬{task.comments.length}</span>}
            {task.tags?.map(tag=><span key={tag} style={{background:"rgba(167,139,250,0.1)",color:"#a78bfa",fontSize:10,padding:"1px 7px",borderRadius:20}}>#{tag}</span>)}
          </div>

          {/* Subtasks */}
          {totalSubs>0 && (
            <div style={{marginTop:8}}>
              <div style={{background:t.input,borderRadius:4,height:4,marginBottom:6,overflow:"hidden"}}>
                <div style={{height:"100%",background:"#a78bfa",width:`${(doneSubtasks/totalSubs)*100}%`,borderRadius:4}}/>
              </div>
              {task.subtasks.map(sub=>(
                <div key={sub._id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                  <button onClick={()=>toggleSubtask(sub._id)} style={{width:15,height:15,borderRadius:4,border:`1.5px solid ${sub.completed?"#22c55e":t.text3}`,background:sub.completed?"#22c55e":"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {sub.completed && <Icon n="check" size={9}/>}
                  </button>
                  <span style={{color:sub.completed?t.text3:t.text2,fontSize:12,textDecoration:sub.completed?"line-through":"none"}}>{sub.title}</span>
                </div>
              ))}
            </div>
          )}

          {/* Dependencies warning */}
          {task.dependsOn?.some(d=>!d.completed) && (
            <div style={{marginTop:6,background:"rgba(245,158,11,0.1)",border:"1px solid rgba(245,158,11,0.3)",borderRadius:8,padding:"6px 10px",fontSize:11,color:"#f59e0b"}}>
              🔗 Blocked by: {task.dependsOn.filter(d=>!d.completed).map(d=>d.title).join(", ")}
            </div>
          )}

          {/* Comments section */}
          {showComments && (
            <div style={{marginTop:10}}>
              {task.comments?.map(c=>(
                <div key={c._id} style={{background:t.input,borderRadius:8,padding:"6px 10px",marginBottom:6,fontSize:12,color:t.text2}}>
                  💬 {c.text} <span style={{color:t.text3,fontSize:10}}>· {new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
              <div style={{display:"flex",gap:6,marginTop:6}}>
                <input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add comment..."
                  onKeyDown={e=>e.key==="Enter"&&addComment()}
                  style={{flex:1,padding:"6px 10px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                <button onClick={addComment} style={{padding:"6px 12px",background:"rgba(167,139,250,0.2)",border:"none",borderRadius:8,color:"#a78bfa",cursor:"pointer",fontSize:12}}>Add</button>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{display:"flex",gap:2,flexShrink:0}}>
          <button onClick={toggleTimer} title={task.activeTimerStart?"Stop timer":"Start timer"}
            style={{background:"none",border:"none",color:task.activeTimerStart?"#22c55e":t.text3,cursor:"pointer",padding:5,borderRadius:6}}>
            <Icon n={task.activeTimerStart?"pause":"time"} size={14}/>
          </button>
          <button onClick={()=>setShowComments(!showComments)}
            style={{background:"none",border:"none",color:showComments?"#a78bfa":t.text3,cursor:"pointer",padding:5,borderRadius:6}}>
            <Icon n="chat" size={14}/>
          </button>
          <button onClick={()=>onEdit(task)} style={{background:"none",border:"none",color:t.text3,cursor:"pointer",padding:5,borderRadius:6}}>
            <Icon n="edit" size={14}/>
          </button>
          <button onClick={()=>onDelete(task._id)} style={{background:"none",border:"none",color:t.text3,cursor:"pointer",padding:5,borderRadius:6}}>
            <Icon n="trash" size={14}/>
          </button>
        </div>
      </div>
    </Card>
  );
});

// ─── Task Modal ───────────────────────────────────────────────────
// ─── Task Modal ───────────────────────────────────────────────────
function TaskModal({ task, token, onClose, onSave }) {
  const { t } = useTheme();
  const [form, setForm] = useState({
    title: task?.title||"", description: task?.description||"",
    category: task?.category||"Personal", priority: task?.priority||"medium",
    dueDate: task?.dueDate?new Date(task.dueDate).toISOString().slice(0,16):"",
    reminderTime: task?.reminderTime?new Date(task.reminderTime).toISOString().slice(0,16):"",
    reminderIntervalMinutes: task?.reminderIntervalMinutes||0,
    recurring: task?.recurring||false, recurringType: task?.recurringType||"daily",
    recurringTime: task?.recurringTime||"",
    tags: task?.tags?.join(", ")||"",
    subtasks: task?.subtasks?.map(s=>s.title)||[],
    estimatedPomodoros: task?.estimatedPomodoros||1,
    estimatedMinutes: task?.estimatedMinutes||0,
    dependsOn: task?.dependsOn?.map(d=>d._id||d)||[],
    status: task?.status||"todo",
    isTemplate: task?.isTemplate||false,
    templateName: task?.templateName||"",
  });
  const [newSub, setNewSub] = useState("");
  const [saving, setSaving] = useState(false);
  const [allTasks, setAllTasks] = useState([]);

  useEffect(() => {
    api("/tasks","GET",null,token).then(setAllTasks).catch(()=>{});
  },[token]);

  // Stable setField — does NOT cause parent re-renders because
  // TaskModal has its own state tree isolated from App state
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const body = { ...form,
        tags: form.tags.split(",").map(s=>s.trim()).filter(Boolean),
        subtasks: form.subtasks.map(t=>({title:t})),
        dueDate: form.dueDate||null,
        reminderTime: form.reminderTime||null,
        recurringType: form.recurring?form.recurringType:null
      };
      if (task) await api("/tasks/"+task._id,"PUT",body,token);
      else await api("/tasks","POST",body,token);
      onSave(); onClose();
    } catch(e) { alert(e.message); } finally { setSaving(false); }
  };

  // Styles computed once per render — stable references
  const iStyle = { width:"100%", boxSizing:"border-box", padding:"9px 12px", background:t.input, border:"1px solid "+t.border, borderRadius:8, color:t.text, fontSize:13, outline:"none", fontFamily:"inherit" };
  const lStyle = { color:t.text3, fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:0.8, display:"block", marginBottom:5 };
  const taStyle = { ...iStyle, resize:"vertical" };
  const selStyle = { ...iStyle, cursor:"pointer" };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",backdropFilter:"blur(4px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:t.bg2,border:"1px solid "+t.border,borderRadius:20,padding:24,width:"100%",maxWidth:540,maxHeight:"92vh",overflow:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{color:t.text,margin:0,fontSize:17}}>{task?"Edit Task":"New Task"}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:t.text3,cursor:"pointer"}}><Icon n="x" size={20}/></button>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div>
            <label style={lStyle}>Title *</label>
            <input placeholder="Task title" value={form.title} onChange={e=>set("title",e.target.value)} style={{...iStyle,fontWeight:600,fontSize:15}}/>
          </div>
          <div>
            <label style={lStyle}>Description</label>
            <textarea placeholder="Description (optional)" value={form.description} onChange={e=>set("description",e.target.value)} rows={2} style={taStyle}/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div>
              <label style={lStyle}>Category</label>
              <select value={form.category} onChange={e=>set("category",e.target.value)} style={selStyle}>
                {["Study","Work","Personal","Fitness","Other"].map(c=><option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={lStyle}>Priority</label>
              <select value={form.priority} onChange={e=>set("priority",e.target.value)} style={selStyle}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div>
              <label style={lStyle}>Due Date & Time</label>
              <input type="datetime-local" value={form.dueDate} onChange={e=>set("dueDate",e.target.value)} style={iStyle}/>
            </div>
            <div>
              <label style={lStyle}>Status</label>
              <select value={form.status} onChange={e=>set("status",e.target.value)} style={selStyle}>
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div>
              <label style={lStyle}>Estimated Pomodoros 🍅</label>
              <input type="number" min={1} max={20} value={form.estimatedPomodoros} onChange={e=>set("estimatedPomodoros",parseInt(e.target.value)||1)} style={iStyle}/>
            </div>
            <div>
              <label style={lStyle}>Estimated Minutes ⏱</label>
              <input type="number" min={0} value={form.estimatedMinutes} onChange={e=>set("estimatedMinutes",parseInt(e.target.value)||0)} style={iStyle}/>
            </div>
          </div>

          <div>
            <label style={lStyle}>Reminder Starts At</label>
            <input type="datetime-local" value={form.reminderTime} onChange={e=>set("reminderTime",e.target.value)} style={iStyle}/>
          </div>
          {form.reminderTime && (
            <div style={{background:"rgba(167,139,250,0.05)",border:"1px solid "+t.border,borderRadius:10,padding:12}}>
              <label style={lStyle}>🔔 Repeat Reminder Every</label>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {[[0,"Off"],[1,"1m"],[2,"2m"],[5,"5m"],[10,"10m"],[15,"15m"],[30,"30m"],[60,"1h"]].map(([v,l])=>(
                  <button key={v} type="button" onClick={()=>set("reminderIntervalMinutes",v)}
                    style={{padding:"5px 12px",border:"none",borderRadius:7,cursor:"pointer",fontSize:12,
                      background:form.reminderIntervalMinutes===v?"rgba(167,139,250,0.3)":t.input,
                      color:form.reminderIntervalMinutes===v?"#a78bfa":t.text3,
                      fontWeight:form.reminderIntervalMinutes===v?700:400,
                      outline:form.reminderIntervalMinutes===v?"2px solid #a78bfa":"none"}}>
                    {l}
                  </button>
                ))}
              </div>
              {form.reminderIntervalMinutes>0 && <p style={{color:t.text3,fontSize:11,margin:"8px 0 0"}}>📧 Email every {form.reminderIntervalMinutes}min until complete.</p>}
            </div>
          )}

          <div style={{background:t.input,border:"1px solid "+t.border,borderRadius:10,padding:12}}>
            <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",color:t.text,fontSize:13}}>
              <input type="checkbox" checked={form.recurring} onChange={e=>set("recurring",e.target.checked)} style={{accentColor:"#a78bfa"}}/>
              🔁 Recurring Task
            </label>
            {form.recurring && (
              <div style={{display:"flex",gap:8,marginTop:10}}>
                <select value={form.recurringType} onChange={e=>set("recurringType",e.target.value)} style={{flex:1,padding:"8px",background:t.bg,border:"1px solid "+t.border,borderRadius:8,color:t.text,outline:"none"}}>
                  <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
                </select>
                <input type="time" value={form.recurringTime} onChange={e=>set("recurringTime",e.target.value)} style={{flex:1,padding:"8px",background:t.bg,border:"1px solid "+t.border,borderRadius:8,color:t.text,outline:"none"}}/>
              </div>
            )}
          </div>

          <div>
            <label style={lStyle}>Subtasks</label>
            {form.subtasks.map((s,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:5}}>
                <span style={{color:t.text2,fontSize:12,flex:1}}>• {s}</span>
                <button onClick={()=>setForm(p=>({...p,subtasks:p.subtasks.filter((_,j)=>j!==i)}))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",padding:3}}><Icon n="x" size={13}/></button>
              </div>
            ))}
            <div style={{display:"flex",gap:6}}>
              <input placeholder="Add subtask... (Enter)" value={newSub}
                onChange={e=>setNewSub(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&newSub.trim()){setForm(p=>({...p,subtasks:[...p.subtasks,newSub.trim()]}));setNewSub("");}}}
                style={{...iStyle,flex:1,marginBottom:0}}/>
              <button onClick={()=>{if(newSub.trim()){setForm(p=>({...p,subtasks:[...p.subtasks,newSub.trim()]}));setNewSub("");}}}
                style={{padding:"7px 12px",background:"rgba(167,139,250,0.15)",border:"none",borderRadius:8,color:"#a78bfa",cursor:"pointer"}}><Icon n="plus" size={14}/></button>
            </div>
          </div>

          <div>
            <label style={lStyle}>Depends On</label>
            <select multiple value={form.dependsOn} onChange={e=>set("dependsOn",Array.from(e.target.selectedOptions,o=>o.value))}
              style={{...selStyle,minHeight:60}}>
              {allTasks.filter(a=>a._id!==task?._id&&!a.completed).map(a=><option key={a._id} value={a._id}>{a.title}</option>)}
            </select>
            <div style={{color:t.text3,fontSize:11,marginTop:3}}>Hold Ctrl to select multiple</div>
          </div>

          <div>
            <label style={lStyle}>Tags (comma separated)</label>
            <input placeholder="react, urgent, project-x" value={form.tags} onChange={e=>set("tags",e.target.value)} style={iStyle}/>
          </div>

          <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",color:t.text2,fontSize:13}}>
            <input type="checkbox" checked={form.isTemplate} onChange={e=>set("isTemplate",e.target.checked)} style={{accentColor:"#a78bfa"}}/>
            💾 Save as Template
          </label>
          {form.isTemplate && <input placeholder="Template name" value={form.templateName} onChange={e=>set("templateName",e.target.value)} style={iStyle}/>}

          <div style={{display:"flex",gap:8,marginTop:4}}>
            <button onClick={onClose} style={{flex:1,padding:"11px",background:t.input,border:"1px solid "+t.border,borderRadius:10,color:t.text2,cursor:"pointer",fontSize:14}}>Cancel</button>
            <button onClick={save} disabled={saving} style={{flex:2,padding:"11px",background:"linear-gradient(135deg,#a78bfa,#7c3aed)",border:"none",borderRadius:10,color:"white",fontWeight:700,cursor:saving?"not-allowed":"pointer",fontSize:14}}>
              {saving?"Saving...":task?"Update Task":"Create Task"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Kanban Board ─────────────────────────────────────────────────
function KanbanPage({ showToast, workspace }) {
  const { token } = useAuth();
  const { t } = useTheme();
  const [cols, setCols] = useState({ todo:[], inprogress:[], done:[] });
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [dragging, setDragging] = useState(null);

  const fetch = useCallback(async () => {
    const q = workspace?`?workspace=${workspace}`:"";
    api(`/tasks/kanban${q}`,"GET",null,token).then(setCols).catch(()=>{});
  },[token,workspace]);

  useEffect(()=>{ fetch(); },[fetch]);

  const onDrop = async (status) => {
    if (!dragging) return;
    try {
      await api(`/tasks/${dragging._id}`,"PUT",{ status, completed: status==="done" },token);
      fetch(); showToast(`Moved to ${status}`);
    } catch(e) { showToast(e.message,"error"); }
    setDragging(null);
  };

  const cols_cfg = [
    { key:"todo",       label:"📋 To Do",      color:"#6b6b8a", accent:"rgba(107,107,138,0.2)" },
    { key:"inprogress", label:"⚡ In Progress", color:"#3b82f6", accent:"rgba(59,130,246,0.15)" },
    { key:"done",       label:"✅ Done",        color:"#22c55e", accent:"rgba(34,197,94,0.15)"  },
  ];

  return (
    <div style={{padding:28}}>
      <PageHeader title="Kanban Board" subtitle="Drag tasks between columns"
        action={<Btn onClick={()=>{setEditTask(null);setShowForm(true);}}><Icon n="plus" size={16}/>Add Task</Btn>}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,minHeight:500}}>
        {cols_cfg.map(col=>(
          <div key={col.key}
            onDragOver={e=>e.preventDefault()}
            onDrop={()=>onDrop(col.key)}
            style={{background:col.accent,border:`1px solid ${t.border}`,borderRadius:16,padding:16,minHeight:400}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <span style={{color:col.color,fontWeight:700,fontSize:14}}>{col.label}</span>
              <span style={{background:t.input,color:t.text3,borderRadius:20,padding:"2px 10px",fontSize:12}}>{cols[col.key]?.length||0}</span>
            </div>
            {cols[col.key]?.map(task=>(
              <div key={task._id} draggable
                onDragStart={()=>setDragging(task)}
                style={{background:t.card,border:`1px solid ${t.border}`,borderRadius:12,padding:12,marginBottom:8,cursor:"grab",
                  borderLeft:`3px solid ${PRIORITY[task.priority]?.color||"#a78bfa"}`}}>
                <div style={{fontWeight:600,fontSize:13,color:t.text,marginBottom:4}}>{task.title}</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
                  <span style={{fontSize:10,background:t.input,color:t.text3,padding:"1px 7px",borderRadius:20}}>{task.category}</span>
                  {task.dueDate && <span style={{fontSize:10,color:t.text3}}>📅{new Date(task.dueDate).toLocaleDateString()}</span>}
                  {task.subtasks?.length>0 && <span style={{fontSize:10,color:t.text3}}>✓{task.subtasks.filter(s=>s.completed).length}/{task.subtasks.length}</span>}
                </div>
                {task.dependsOn?.some(d=>!d.completed) && (
                  <div style={{marginTop:6,fontSize:10,color:"#f59e0b"}}>🔗 Blocked</div>
                )}
                <div style={{display:"flex",justifyContent:"flex-end",gap:4,marginTop:8}}>
                  <button onClick={()=>{setEditTask(task);setShowForm(true);}} style={{background:"none",border:"none",color:t.text3,cursor:"pointer",padding:3}}><Icon n="edit" size={12}/></button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      {showForm && <TaskModal task={editTask} token={token} onClose={()=>{setShowForm(false);setEditTask(null);}} onSave={()=>{fetch();showToast(editTask?"Task updated!":"Task created!");}}/>}
    </div>
  );
}

// ─── Eisenhower Matrix ────────────────────────────────────────────
function EisenhowerPage() {
  const { token } = useAuth();
  const { t } = useTheme();
  const [matrix, setMatrix] = useState({ do_now:[], schedule:[], delegate:[], eliminate:[] });

  useEffect(()=>{
    api("/tasks/eisenhower","GET",null,token).then(setMatrix).catch(()=>{});
  },[token]);

  const quadrants = [
    { key:"do_now",   label:"Do Now",   sub:"Urgent + Important",    color:"#ef4444", icon:"🔥" },
    { key:"schedule", label:"Schedule", sub:"Not Urgent + Important", color:"#a78bfa", icon:"📅" },
    { key:"delegate", label:"Delegate", sub:"Urgent + Not Important", color:"#f59e0b", icon:"👤" },
    { key:"eliminate",label:"Eliminate",sub:"Neither Urgent nor Important", color:"#22c55e", icon:"🗑️" },
  ];

  return (
    <div style={{padding:28}}>
      <PageHeader title="Eisenhower Matrix" subtitle="Prioritize tasks by urgency and importance"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        {quadrants.map(q=>(
          <Card key={q.key} style={{borderTop:`3px solid ${q.color}`}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
              <span style={{fontSize:20}}>{q.icon}</span>
              <div>
                <div style={{color:q.color,fontWeight:700,fontSize:14}}>{q.label}</div>
                <div style={{color:t.text3,fontSize:11}}>{q.sub}</div>
              </div>
              <span style={{marginLeft:"auto",background:t.input,color:t.text3,borderRadius:20,padding:"2px 10px",fontSize:12}}>{matrix[q.key]?.length||0}</span>
            </div>
            <div style={{marginTop:10,display:"flex",flexDirection:"column",gap:6}}>
              {matrix[q.key]?.map(task=>(
                <div key={task._id} style={{background:t.input,borderRadius:8,padding:"8px 12px",borderLeft:`2px solid ${q.color}`}}>
                  <div style={{color:t.text,fontSize:13,fontWeight:600}}>{task.title}</div>
                  <div style={{color:t.text3,fontSize:11,marginTop:2}}>{task.category}{task.dueDate?` · 📅${new Date(task.dueDate).toLocaleDateString()}`:""}</div>
                </div>
              ))}
              {!matrix[q.key]?.length && <div style={{color:t.text3,fontSize:12,textAlign:"center",padding:"12px 0"}}>No tasks here</div>}
            </div>
          </Card>
        ))}
      </div>
      <Card style={{marginTop:16,background:"rgba(167,139,250,0.05)"}}>
        <div style={{color:t.text3,fontSize:12}}>
          <strong style={{color:t.accent}}>How it works:</strong> Tasks are sorted automatically.
          High priority + due soon = <strong style={{color:"#ef4444"}}>Do Now</strong>.
          High priority + no deadline = <strong style={{color:"#a78bfa"}}>Schedule</strong>.
          Medium priority + due soon = <strong style={{color:"#f59e0b"}}>Delegate</strong>.
          Low priority + no deadline = <strong style={{color:"#22c55e"}}>Eliminate</strong>.
        </div>
      </Card>
    </div>
  );
}

// ─── Calendar Page ────────────────────────────────────────────────
function CalendarPage() {
  const { token } = useAuth();
  const { t } = useTheme();
  const [date, setDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [selected, setSelected] = useState(null);
  const year = date.getFullYear(), month = date.getMonth();
  const firstDay = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const today = new Date();
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  useEffect(()=>{
    const s = new Date(year,month,1).toISOString();
    const e = new Date(year,month+1,0).toISOString();
    api(`/tasks/calendar?start=${s}&end=${e}`,"GET",null,token).then(setTasks).catch(()=>{});
  },[token,year,month]);

  const dayTasks = (day) => tasks.filter(t=>{
    if(!t.dueDate) return false;
    const d = new Date(t.dueDate);
    return d.getFullYear()===year && d.getMonth()===month && d.getDate()===day;
  });

  return (
    <div style={{padding:28}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h1 style={{color:t.text,margin:0,fontSize:22,fontWeight:800}}>Calendar</h1>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <Btn onClick={()=>setDate(new Date(year,month-1,1))} variant="secondary" size="sm">◀</Btn>
          <span style={{color:t.text,fontWeight:700,minWidth:150,textAlign:"center"}}>{MONTHS[month]} {year}</span>
          <Btn onClick={()=>setDate(new Date(year,month+1,1))} variant="secondary" size="sm">▶</Btn>
          <Btn onClick={()=>setDate(new Date())} variant="secondary" size="sm">Today</Btn>
        </div>
      </div>

      <Card style={{overflow:"hidden",padding:0}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",background:"rgba(167,139,250,0.05)"}}>
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>(
            <div key={d} style={{padding:"10px 0",textAlign:"center",color:t.text3,fontSize:12,fontWeight:600}}>{d}</div>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)"}}>
          {[...Array(firstDay)].map((_,i)=><div key={`e${i}`} style={{minHeight:80,borderTop:`1px solid ${t.border}`}}/>)}
          {[...Array(daysInMonth)].map((_,i)=>{
            const day=i+1, dt=dayTasks(day);
            const isToday=today.getFullYear()===year&&today.getMonth()===month&&today.getDate()===day;
            const isSel=selected===day;
            return (
              <div key={day} onClick={()=>setSelected(isSel?null:day)}
                style={{minHeight:80,borderTop:`1px solid ${t.border}`,padding:"6px",cursor:"pointer",
                  background:isToday?"rgba(167,139,250,0.1)":isSel?"rgba(167,139,250,0.05)":"transparent"}}>
                <div style={{width:26,height:26,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:"50%",fontSize:13,fontWeight:isToday?700:400,background:isToday?"#a78bfa":"transparent",color:isToday?"white":t.text}}>{day}</div>
                {dt.slice(0,2).map(task=>(
                  <div key={task._id} style={{fontSize:9,padding:"1px 5px",borderRadius:4,marginTop:2,background:PRIORITY[task.priority]?.bg||"rgba(167,139,250,0.1)",color:PRIORITY[task.priority]?.color||"#a78bfa",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{task.title}</div>
                ))}
                {dt.length>2 && <div style={{fontSize:9,color:t.text3,marginTop:1}}>+{dt.length-2} more</div>}
              </div>
            );
          })}
        </div>
      </Card>

      {selected && (
        <Card style={{marginTop:16}}>
          <div style={{color:t.accent,fontWeight:600,marginBottom:12}}>{MONTHS[month]} {selected}, {year}</div>
          {dayTasks(selected).length===0
            ? <p style={{color:t.text3,fontSize:13}}>No tasks this day.</p>
            : dayTasks(selected).map(task=>(
              <div key={task._id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:t.input,borderRadius:10,marginBottom:6,borderLeft:`3px solid ${PRIORITY[task.priority]?.color||"#a78bfa"}`}}>
                <div style={{flex:1}}>
                  <div style={{color:task.completed?t.text3:t.text,fontSize:13,textDecoration:task.completed?"line-through":"none"}}>{task.title}</div>
                  <div style={{color:t.text3,fontSize:11}}>{task.category} · {new Date(task.dueDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</div>
                </div>
                {task.completed && <span style={{color:"#22c55e",fontSize:11,fontWeight:600}}>✓ Done</span>}
              </div>
            ))
          }
        </Card>
      )}
    </div>
  );
}

// ─── Pomodoro Page ────────────────────────────────────────────────
function PomodoroPage({ showToast }) {
  const { token } = useAuth();
  const { t } = useTheme();
  const [mode, setMode] = useState("focus");
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25*60);
  const [sessions, setSessions] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [selTask, setSelTask] = useState("");
  const [stats, setStats] = useState({ count:0, totalMinutes:0 });

  const durations = { focus:25*60, short_break:5*60, long_break:15*60 };
  const modeColors = { focus:"#ef4444", short_break:"#22c55e", long_break:"#3b82f6" };

  useEffect(()=>{
    api("/tasks?completed=false","GET",null,token).then(setTasks).catch(()=>{});
    api("/pomodoro/stats","GET",null,token).then(setStats).catch(()=>{});
  },[token]);

  useEffect(()=>{ setTimeLeft(durations[mode]); setRunning(false); },[mode]);

  useEffect(()=>{
    if(!running) return;
    const id = setInterval(()=>{
      setTimeLeft(prev=>{
        if(prev<=1){
          setRunning(false);
          if(mode==="focus"){
            setSessions(s=>s+1);
            api("/pomodoro","POST",{type:"focus",duration:25,taskTitle:selTask||"Free focus"},token).catch(()=>{});
            api("/pomodoro/stats","GET",null,token).then(setStats).catch(()=>{});
            if(selTask) showToast(`🍅 Focus complete! Task: ${selTask}`);
            else showToast("🍅 Focus session complete!");
          }
          return 0;
        }
        return prev-1;
      });
    },1000);
    return ()=>clearInterval(id);
  },[running,mode,token,selTask]);

  const mins = String(Math.floor(timeLeft/60)).padStart(2,"0");
  const secs = String(timeLeft%60).padStart(2,"0");
  const progress = ((durations[mode]-timeLeft)/durations[mode])*100;
  const R = 90, C = 2*Math.PI*R;

  return (
    <div style={{padding:28,maxWidth:600,margin:"0 auto"}}>
      <PageHeader title="Pomodoro Timer" subtitle="25-minute deep focus sessions"/>

      {/* Mode buttons */}
      <div style={{display:"flex",gap:6,marginBottom:28,background:t.input,borderRadius:12,padding:4}}>
        {[["focus","🍅 Focus"],["short_break","☕ Short Break"],["long_break","🌴 Long Break"]].map(([m,l])=>(
          <button key={m} onClick={()=>setMode(m)} style={{flex:1,padding:"10px",border:"none",borderRadius:8,cursor:"pointer",
            background:mode===m?`${modeColors[m]}22`:"transparent",
            color:mode===m?modeColors[m]:t.text3,fontWeight:mode===m?700:400,fontSize:12,
            borderBottom:mode===m?`2px solid ${modeColors[m]}`:"2px solid transparent"}}>
            {l}
          </button>
        ))}
      </div>

      {/* Circle Timer */}
      <div style={{display:"flex",justifyContent:"center",marginBottom:28}}>
        <div style={{position:"relative",width:240,height:240}}>
          <svg width={240} height={240} style={{transform:"rotate(-90deg)"}}>
            <circle cx={120} cy={120} r={R} fill="none" stroke={t.input} strokeWidth={8}/>
            <circle cx={120} cy={120} r={R} fill="none" stroke={modeColors[mode]} strokeWidth={8}
              strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C-(progress/100)*C}
              style={{transition:"stroke-dashoffset 0.8s"}}/>
          </svg>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            <div style={{fontSize:48,fontWeight:800,color:t.text,letterSpacing:-2,fontVariantNumeric:"tabular-nums"}}>{mins}:{secs}</div>
            <div style={{color:t.text3,fontSize:12,marginTop:4}}>{mode==="focus"?"Focus Time":mode==="short_break"?"Short Break":"Long Break"}</div>
            {running && selTask && <div style={{color:modeColors[mode],fontSize:11,marginTop:4,maxWidth:140,textAlign:"center",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>📌 {selTask}</div>}
          </div>
        </div>
      </div>

      {/* Task selector */}
      <select value={selTask} onChange={e=>setSelTask(e.target.value)}
        style={{width:"100%",padding:"11px",background:t.input,border:`1px solid ${t.border}`,borderRadius:10,color:t.text,fontSize:13,outline:"none",fontFamily:"inherit",marginBottom:16}}>
        <option value="">📋 Select task to focus on (optional)</option>
        {tasks.map(task=><option key={task._id} value={task.title}>{task.title}</option>)}
      </select>

      {/* Controls */}
      <div style={{display:"flex",gap:12,justifyContent:"center",marginBottom:24}}>
        <button onClick={()=>{setTimeLeft(durations[mode]);setRunning(false);}}
          style={{width:48,height:48,borderRadius:"50%",background:t.input,border:`1px solid ${t.border}`,color:t.text2,cursor:"pointer"}}>↺</button>
        <button onClick={()=>setRunning(!running)} style={{width:64,height:64,borderRadius:"50%",border:"none",cursor:"pointer",
          background:running?"rgba(239,68,68,0.2)":modeColors[mode]==="focus"?"linear-gradient(135deg,#a78bfa,#7c3aed)":"linear-gradient(135deg,#22c55e,#16a34a)",
          color:"white",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${modeColors[mode]}44`}}>
          <Icon n={running?"pause":"play"} size={22}/>
        </button>
        <button onClick={()=>{if(mode==="focus")setMode("short_break");else setMode("focus");}}
          style={{width:48,height:48,borderRadius:"50%",background:t.input,border:`1px solid ${t.border}`,color:t.text2,cursor:"pointer"}}>
          <Icon n="skip" size={18}/>
        </button>
      </div>

      {/* Session dots */}
      <div style={{textAlign:"center",marginBottom:20}}>
        <div style={{color:t.text3,fontSize:12,marginBottom:8}}>Sessions today</div>
        <div style={{display:"flex",justifyContent:"center",gap:6,flexWrap:"wrap"}}>
          {[...Array(Math.max(sessions,4))].map((_,i)=>(
            <div key={i} style={{width:14,height:14,borderRadius:"50%",background:i<sessions?"#ef4444":t.input}}/>
          ))}
        </div>
        <div style={{color:"#ef4444",fontWeight:700,fontSize:20,marginTop:8}}>{sessions} 🍅 this session</div>
      </div>

      {/* Today stats */}
      <Card>
        <div style={{display:"flex",justifyContent:"space-around",textAlign:"center"}}>
          <div><div style={{color:t.text,fontSize:24,fontWeight:800}}>{stats.count}</div><div style={{color:t.text3,fontSize:12}}>Sessions today</div></div>
          <div><div style={{color:t.text,fontSize:24,fontWeight:800}}>{Math.round((stats.totalMinutes||0)/60*10)/10}h</div><div style={{color:t.text3,fontSize:12}}>Focus time</div></div>
          <div><div style={{color:t.text,fontSize:24,fontWeight:800}}>{(stats.count||0)*25}</div><div style={{color:t.text3,fontSize:12}}>Minutes focused</div></div>
        </div>
      </Card>
    </div>
  );
}

// ─── Habits Page ──────────────────────────────────────────────────
function HabitsPage({ showToast }) {
  const { token } = useAuth();
  const { t } = useTheme();
  const [habits, setHabits] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:"", icon:"✅", color:"#a78bfa", targetTime:"", frequency:"daily" });

  const fetch = ()=>api("/habits","GET",null,token).then(setHabits).catch(()=>{});
  useEffect(()=>{ fetch(); },[token]);

  const addHabit = async () => {
    if(!form.name.trim()) return;
    try { await api("/habits","POST",form,token); setForm({name:"",icon:"✅",color:"#a78bfa",targetTime:"",frequency:"daily"}); setShowForm(false); fetch(); showToast("Habit added!"); }
    catch(e) { showToast(e.message,"error"); }
  };

  const logHabit = async (id) => {
    try { await api(`/habits/${id}/log`,"PUT",{},token); fetch(); }
    catch(e) { showToast(e.message,"error"); }
  };

  const del = async (id) => {
    try { await api(`/habits/${id}`,"DELETE",null,token); fetch(); showToast("Habit removed"); }
    catch(e) { showToast(e.message,"error"); }
  };

  const today = new Date(); today.setHours(0,0,0,0);
  const isDoneToday = h => h.logs?.some(l=>{ const d=new Date(l.date); d.setHours(0,0,0,0); return d.getTime()===today.getTime() && l.completed; });

  const ICONS = ["✅","💪","📚","🏋️","🧘","💻","🎯","🌙","🏃","🥗","💧","🎨","📝","🎵","🌿","☕"];
  const completedToday = habits.filter(isDoneToday).length;

  return (
    <div style={{padding:28}}>
      <PageHeader title="Habit Tracker" subtitle={`${completedToday}/${habits.length} habits done today`}
        action={<Btn onClick={()=>setShowForm(!showForm)}><Icon n="plus" size={16}/>Add Habit</Btn>}/>

      {/* Today progress */}
      {habits.length>0 && (
        <Card style={{marginBottom:20}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <span style={{color:t.text2,fontSize:13,fontWeight:600}}>Today's Habits</span>
            <span style={{color:t.accent,fontWeight:700}}>{completedToday}/{habits.length}</span>
          </div>
          <div style={{background:t.input,borderRadius:8,height:12,overflow:"hidden"}}>
            <div style={{height:"100%",background:"linear-gradient(90deg,#a78bfa,#22c55e)",width:`${habits.length>0?(completedToday/habits.length)*100:0}%`,borderRadius:8,transition:"width 0.5s"}}/>
          </div>
        </Card>
      )}

      {showForm && (
        <Card style={{marginBottom:20}}>
          <div style={{color:t.accent,fontSize:13,fontWeight:600,marginBottom:12}}>New Habit</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}>
            <input placeholder="Habit name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}
              style={{flex:1,minWidth:160,padding:"9px 12px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
            <input type="time" value={form.targetTime} onChange={e=>setForm(p=>({...p,targetTime:e.target.value}))}
              style={{padding:"9px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,outline:"none"}}/>
            <select value={form.frequency} onChange={e=>setForm(p=>({...p,frequency:e.target.value}))}
              style={{padding:"9px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,outline:"none",fontFamily:"inherit"}}>
              <option value="daily">Daily</option><option value="weekly">Weekly</option>
            </select>
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
            {ICONS.map(ico=>(
              <button key={ico} onClick={()=>setForm(p=>({...p,icon:ico}))}
                style={{width:34,height:34,fontSize:16,border:`2px solid ${form.icon===ico?"#a78bfa":"transparent"}`,borderRadius:8,background:t.input,cursor:"pointer"}}>{ico}</button>
            ))}
          </div>
          <div style={{display:"flex",gap:8}}>
            <Btn onClick={()=>setShowForm(false)} variant="secondary" style={{flex:1,justifyContent:"center"}}>Cancel</Btn>
            <Btn onClick={addHabit} style={{flex:2,justifyContent:"center"}}>Add Habit</Btn>
          </div>
        </Card>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:16}}>
        {habits.map(habit=>{
          const done=isDoneToday(habit);
          const last7 = [...Array(7)].map((_,i)=>{
            const d=new Date(today); d.setDate(d.getDate()-i);
            return habit.logs?.some(l=>{ const ld=new Date(l.date); ld.setHours(0,0,0,0); return ld.getTime()===d.getTime()&&l.completed; });
          }).reverse();
          return (
            <Card key={habit._id} style={{border:`1px solid ${done?"rgba(34,197,94,0.3)":t.border}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:28}}>{habit.icon}</span>
                  <div>
                    <div style={{color:t.text,fontWeight:600,fontSize:14}}>{habit.name}</div>
                    <div style={{color:t.text3,fontSize:11}}>{habit.frequency}{habit.targetTime?` · ⏰${habit.targetTime}`:""}</div>
                  </div>
                </div>
                <button onClick={()=>del(habit._id)} style={{background:"none",border:"none",color:t.text3,cursor:"pointer",padding:3}}><Icon n="trash" size={13}/></button>
              </div>

              {/* 7-day grid */}
              <div style={{display:"flex",gap:4,marginBottom:12}}>
                {last7.map((done,i)=>(
                  <div key={i} title={`${i===6?"Today":i===5?"Yesterday":`${6-i} days ago`}`}
                    style={{flex:1,height:20,borderRadius:4,background:done?"#22c55e":t.input}}/>
                ))}
              </div>

              <div style={{display:"flex",gap:12,marginBottom:12}}>
                <div style={{textAlign:"center"}}>
                  <div style={{color:"#fb923c",fontSize:22,fontWeight:800}}>🔥{habit.streak}</div>
                  <div style={{color:t.text3,fontSize:10}}>Streak</div>
                </div>
                <div style={{textAlign:"center"}}>
                  <div style={{color:t.accent,fontSize:22,fontWeight:800}}>{habit.longestStreak}</div>
                  <div style={{color:t.text3,fontSize:10}}>Best</div>
                </div>
              </div>

              <button onClick={()=>logHabit(habit._id)} style={{width:"100%",padding:"11px",border:"none",borderRadius:10,cursor:"pointer",
                background:done?"rgba(34,197,94,0.15)":"rgba(167,139,250,0.15)",
                color:done?"#22c55e":"#a78bfa",fontWeight:600,fontSize:13,
                borderBottom:done?"2px solid #22c55e":"2px solid #a78bfa"}}>
                {done?"✅ Completed Today!":"Mark Complete"}
              </button>
            </Card>
          );
        })}
        {!habits.length && (
          <div style={{textAlign:"center",padding:"60px 20px",color:t.text3,gridColumn:"1/-1"}}>
            <div style={{fontSize:48,marginBottom:12}}>🎯</div>
            <div>Add your first habit to start tracking!</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Time Tracker Page ────────────────────────────────────────────
function TimeTrackPage() {
  const { token } = useAuth();
  const { t } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(()=>{
    api("/tasks?completed=false","GET",null,token).then(setTasks).catch(()=>{});
    api("/timelogs/summary","GET",null,token).then(setSummary).catch(()=>{});
    api("/timelogs","GET",null,token).then(setLogs).catch(()=>{});
  },[token]);

  const startTimer = async (taskId) => {
    try { await api(`/tasks/${taskId}/timer/start`,"POST",null,token); api("/tasks?completed=false","GET",null,token).then(setTasks); }
    catch(e) { console.error(e); }
  };

  const stopTimer = async (taskId) => {
    try {
      await api(`/tasks/${taskId}/timer/stop`,"POST",null,token);
      api("/tasks?completed=false","GET",null,token).then(setTasks);
      api("/timelogs/summary","GET",null,token).then(setSummary);
      api("/timelogs","GET",null,token).then(setLogs);
    } catch(e) { console.error(e); }
  };

  const totalMins = summary.reduce((s,d)=>s+d.totalMinutes,0);
  const COLORS = ["#a78bfa","#3b82f6","#22c55e","#f59e0b","#ef4444"];

  return (
    <div style={{padding:28}}>
      <PageHeader title="Time Tracker" subtitle="Track time spent on each task"/>

      {/* Active timers */}
      {tasks.filter(t=>t.activeTimerStart).length>0 && (
        <Card style={{marginBottom:20,border:"1px solid rgba(34,197,94,0.3)"}}>
          <div style={{color:"#22c55e",fontWeight:600,fontSize:14,marginBottom:12}}>⏱ Active Timers</div>
          {tasks.filter(task=>task.activeTimerStart).map(task=>{
            const elapsedMins = Math.floor((Date.now()-new Date(task.activeTimerStart).getTime())/60000);
            return (
              <div key={task._id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:"rgba(34,197,94,0.1)",borderRadius:10,marginBottom:8}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:"#22c55e",animation:"pulse 1s infinite"}}/>
                <div style={{flex:1}}>
                  <div style={{color:t.text,fontWeight:600,fontSize:13}}>{task.title}</div>
                  <div style={{color:t.text3,fontSize:11}}>{task.category}</div>
                </div>
                <div style={{color:"#22c55e",fontWeight:700,fontSize:15}}>{elapsedMins}m</div>
                <button onClick={()=>stopTimer(task._id)} style={{padding:"6px 14px",background:"rgba(239,68,68,0.15)",border:"1px solid rgba(239,68,68,0.3)",borderRadius:8,color:"#ef4444",cursor:"pointer",fontSize:12,fontWeight:600}}>Stop</button>
              </div>
            );
          })}
        </Card>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
        {/* Category breakdown */}
        <Card>
          <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:16}}>⏱ Time by Category (this week)</div>
          {summary.length===0
            ? <div style={{color:t.text3,fontSize:13,textAlign:"center",padding:"20px 0"}}>No time tracked yet. Start a timer on a task!</div>
            : summary.map((s,i)=>(
              <div key={s.category} style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{color:t.text2,fontSize:13}}>{s.category||"Other"}</span>
                  <span style={{color:t.text3,fontSize:12}}>{s.hours}h ({s.percentage}%)</span>
                </div>
                <div style={{background:t.input,borderRadius:6,height:10,overflow:"hidden"}}>
                  <div style={{height:"100%",background:COLORS[i%COLORS.length],width:`${s.percentage}%`,borderRadius:6}}/>
                </div>
              </div>
            ))
          }
          {totalMins>0 && (
            <div style={{borderTop:`1px solid ${t.border}`,paddingTop:12,marginTop:8,color:t.accent,fontWeight:700,fontSize:14}}>
              Total: {(totalMins/60).toFixed(1)}h this week
            </div>
          )}
        </Card>

        {/* Start timer on task */}
        <Card>
          <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:16}}>▶ Start Timer on Task</div>
          <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:300,overflowY:"auto"}}>
            {tasks.filter(task=>!task.activeTimerStart).map(task=>(
              <div key={task._id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:t.input,borderRadius:10}}>
                <div style={{flex:1}}>
                  <div style={{color:t.text,fontSize:13,fontWeight:600}}>{task.title}</div>
                  <div style={{color:t.text3,fontSize:11}}>{task.category}{task.totalTimeMinutes>0?` · ${task.totalTimeMinutes}m logged`:""}</div>
                </div>
                <button onClick={()=>startTimer(task._id)}
                  style={{padding:"5px 12px",background:"rgba(167,139,250,0.15)",border:"1px solid rgba(167,139,250,0.3)",borderRadius:8,color:"#a78bfa",cursor:"pointer",fontSize:12,fontWeight:600}}>
                  ▶ Start
                </button>
              </div>
            ))}
            {tasks.length===0 && <div style={{color:t.text3,fontSize:13,textAlign:"center",padding:"20px 0"}}>No pending tasks</div>}
          </div>
        </Card>
      </div>

      {/* Recent logs */}
      {logs.length>0 && (
        <Card>
          <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:14}}>📋 Recent Time Logs</div>
          {logs.slice(0,10).map(log=>(
            <div key={log._id} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 12px",background:t.input,borderRadius:10,marginBottom:6}}>
              <div style={{flex:1}}>
                <div style={{color:t.text,fontSize:13}}>{log.taskTitle||"Unknown task"}</div>
                <div style={{color:t.text3,fontSize:11}}>{new Date(log.createdAt).toLocaleDateString()} · {log.category}</div>
              </div>
              <div style={{color:t.accent,fontWeight:700,fontSize:13}}>{log.durationMinutes}m</div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// ─── Gamification Page ────────────────────────────────────────────
function GamificationPage() {
  const { token, user } = useAuth();
  const { t } = useTheme();
  const [profile, setProfile] = useState(null);
  const [allAch, setAllAch] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [weeklyGoal, setWeeklyGoal] = useState(20);
  const [goalInput, setGoalInput] = useState(false);

  useEffect(()=>{
    api("/gamification/profile","GET",null,token).then(setProfile).catch(()=>{});
    api("/dashboard/achievements","GET",null,token).then(setAllAch).catch(()=>{});
    api("/gamification/leaderboard","GET",null,token).then(setLeaderboard).catch(()=>{});
  },[token]);

  const setGoal = async () => {
    await api("/dashboard/weekly-goal","POST",{target:weeklyGoal},token);
    api("/gamification/profile","GET",null,token).then(setProfile);
    setGoalInput(false);
  };

  if (!profile) return <div style={{padding:28,color:t.text3}}>Loading...</div>;

  const xpPct = Math.min((profile.xp/profile.xpNeeded)*100,100);
  const currentGoal = profile.weeklyGoals?.slice(-1)[0];

  return (
    <div style={{padding:28}}>
      <PageHeader title="Level & XP" subtitle="Track your productivity progress"/>

      {/* Level card */}
      <Card style={{marginBottom:20,background:"linear-gradient(135deg,rgba(124,58,237,0.15),rgba(167,139,250,0.08))"}}>
        <div style={{display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"}}>
          <div style={{width:80,height:80,borderRadius:"50%",background:"linear-gradient(135deg,#a78bfa,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,fontWeight:800,color:"white",flexShrink:0}}>
            {profile.level}
          </div>
          <div style={{flex:1}}>
            <div style={{color:t.accent,fontWeight:700,fontSize:20}}>{profile.levelName}</div>
            <div style={{color:t.text3,fontSize:13,marginBottom:8}}>Level {profile.level} · {profile.xp}/{profile.xpNeeded} XP to next level</div>
            <div style={{background:t.input,borderRadius:8,height:14,overflow:"hidden"}}>
              <div style={{height:"100%",background:"linear-gradient(90deg,#a78bfa,#7c3aed)",width:`${xpPct}%`,borderRadius:8,transition:"width 1s"}}/>
            </div>
          </div>
          <div style={{display:"flex",gap:16}}>
            <div style={{textAlign:"center"}}>
              <div style={{color:"#fb923c",fontSize:28,fontWeight:800}}>🔥{profile.streak}</div>
              <div style={{color:t.text3,fontSize:11}}>Current</div>
            </div>
            <div style={{textAlign:"center"}}>
              <div style={{color:t.accent,fontSize:28,fontWeight:800}}>{profile.longestStreak}</div>
              <div style={{color:t.text3,fontSize:11}}>Best Streak</div>
            </div>
          </div>
        </div>
      </Card>

      {/* XP Guide */}
      <Card style={{marginBottom:20}}>
        <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:12}}>💰 How to Earn XP</div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          {[["🔴 High task","30 XP"],["🟡 Medium task","20 XP"],["🟢 Low task","10 XP"],["🔥 Daily login","Streak bonus"],["🍅 Pomodoro","Session logged"]].map(([act,xp])=>(
            <div key={act} style={{background:t.input,borderRadius:10,padding:"10px 14px",textAlign:"center",flex:1,minWidth:90}}>
              <div style={{fontSize:13,color:t.text}}>{act}</div>
              <div style={{color:t.accent,fontWeight:700,fontSize:14,marginTop:4}}>{xp}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Weekly goal */}
      <Card style={{marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{color:t.accent,fontWeight:600,fontSize:14}}>🎯 Weekly Challenge</div>
          <Btn onClick={()=>setGoalInput(!goalInput)} variant="secondary" size="sm">Set Goal</Btn>
        </div>
        {goalInput && (
          <div style={{display:"flex",gap:8,marginBottom:12}}>
            <input type="number" min={1} max={100} value={weeklyGoal} onChange={e=>setWeeklyGoal(parseInt(e.target.value)||20)}
              style={{flex:1,padding:"8px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,outline:"none",fontFamily:"inherit"}}/>
            <Btn onClick={setGoal} size="sm">Save</Btn>
          </div>
        )}
        {currentGoal ? (
          <>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
              <span style={{color:t.text2,fontSize:13}}>Complete {currentGoal.target} tasks this week</span>
              <span style={{color:t.accent,fontWeight:700}}>{currentGoal.completed}/{currentGoal.target}</span>
            </div>
            <div style={{background:t.input,borderRadius:8,height:14,overflow:"hidden"}}>
              <div style={{height:"100%",background:currentGoal.achieved?"#22c55e":"linear-gradient(90deg,#a78bfa,#7c3aed)",width:`${Math.min((currentGoal.completed/currentGoal.target)*100,100)}%`,borderRadius:8}}/>
            </div>
            {currentGoal.achieved && <div style={{color:"#22c55e",fontWeight:700,marginTop:8,fontSize:14}}>🎉 Weekly goal achieved!</div>}
          </>
        ) : <div style={{color:t.text3,fontSize:13}}>No goal set yet. Click "Set Goal" to start!</div>}
      </Card>

      {/* Achievements */}
      <Card style={{marginBottom:20}}>
        <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:14}}>🏆 Achievements ({allAch.filter(a=>a.unlocked).length}/{allAch.length})</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:10}}>
          {allAch.map(a=>(
            <div key={a.id} style={{background:a.unlocked?"rgba(167,139,250,0.1)":t.input,border:`1px solid ${a.unlocked?"rgba(167,139,250,0.3)":t.border}`,borderRadius:12,padding:"12px 10px",textAlign:"center",opacity:a.unlocked?1:0.5}}>
              <div style={{fontSize:28,marginBottom:4}}>{a.icon}</div>
              <div style={{color:a.unlocked?t.text:t.text3,fontSize:12,fontWeight:600}}>{a.name}</div>
              <div style={{color:t.text3,fontSize:10,marginTop:3}}>{a.description}</div>
              {a.unlocked && <div style={{color:"#22c55e",fontSize:10,marginTop:4}}>✓ Unlocked</div>}
            </div>
          ))}
        </div>
      </Card>

      {/* Leaderboard */}
      <Card>
        <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:14}}>🏅 Leaderboard</div>
        {leaderboard.map((u,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",background:u.name===user?.name?"rgba(167,139,250,0.1)":t.input,borderRadius:10,marginBottom:6,border:u.name===user?.name?`1px solid rgba(167,139,250,0.3)`:
`1px solid transparent`}}>
            <div style={{width:28,height:28,borderRadius:"50%",background:i===0?"#fbbf24":i===1?"#94a3b8":i===2?"#cd7c2f":"rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,color:i<3?"white":t.text3}}>
              {i+1}
            </div>
            <div style={{flex:1}}>
              <div style={{color:t.text,fontSize:13,fontWeight:600}}>{u.name}{u.name===user?.name?" (You)":""}</div>
              <div style={{color:t.text3,fontSize:11}}>Lv.{u.level} {u.levelName} · 🔥{u.streak}</div>
            </div>
            <div style={{color:t.accent,fontWeight:700,fontSize:13}}>{u.xp} XP</div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── Templates Page ───────────────────────────────────────────────
function TemplatesPage({ showToast }) {
  const { token } = useAuth();
  const { t } = useTheme();
  const [templates, setTemplates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editTmpl, setEditTmpl] = useState(null);

  const fetch = ()=>api("/templates","GET",null,token).then(setTemplates).catch(()=>{});
  useEffect(()=>{ fetch(); },[token]);

  const applyTemplate = async (id) => {
    const dueDate = new Date(); dueDate.setDate(dueDate.getDate()+1);
    try {
      await api(`/templates/${id}/use`,"POST",{ dueDate: dueDate.toISOString() },token);
      showToast("Task created from template!");
    } catch(e) { showToast(e.message,"error"); }
  };

  const del = async (id) => {
    if(!window.confirm("Delete this template?")) return;
    try { await api(`/templates/${id}`,"DELETE",null,token); fetch(); showToast("Template deleted"); }
    catch(e) { showToast(e.message,"error"); }
  };

  return (
    <div style={{padding:28}}>
      <PageHeader title="Task Templates" subtitle="Reuse common task structures"
        action={<Btn onClick={()=>{setEditTmpl(null);setShowForm(true);}}><Icon n="plus" size={16}/>New Template</Btn>}/>

      <Card style={{marginBottom:20,background:"rgba(167,139,250,0.05)"}}>
        <div style={{color:t.text3,fontSize:13}}>
          💡 Templates let you quickly create tasks with pre-filled subtasks, category, priority and estimated time.
          You can also save any task as a template from the task creation form.
        </div>
      </Card>

      {templates.length===0
        ? <div style={{textAlign:"center",padding:"60px 20px"}}>
            <div style={{fontSize:48,marginBottom:12}}>📄</div>
            <div style={{color:t.text3}}>No templates yet. Create one to speed up task creation!</div>
          </div>
        : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
            {templates.map(tmpl=>(
              <Card key={tmpl._id} style={{borderTop:`3px solid ${PRIORITY[tmpl.priority]?.color||"#a78bfa"}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div>
                    <div style={{color:t.text,fontWeight:700,fontSize:15}}>{tmpl.templateName||tmpl.title}</div>
                    <div style={{color:t.text3,fontSize:12,marginTop:2}}>{tmpl.title}</div>
                  </div>
                  <button onClick={()=>del(tmpl._id)} style={{background:"none",border:"none",color:t.text3,cursor:"pointer",padding:3}}><Icon n="trash" size={14}/></button>
                </div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
                  <span style={{background:t.input,color:t.text3,fontSize:11,padding:"2px 8px",borderRadius:20}}>📁{tmpl.category}</span>
                  <span style={{color:PRIORITY[tmpl.priority]?.color,fontSize:11,background:PRIORITY[tmpl.priority]?.bg,padding:"2px 8px",borderRadius:20}}>{PRIORITY[tmpl.priority]?.label}</span>
                  {tmpl.estimatedPomodoros>0 && <span style={{background:t.input,color:t.text3,fontSize:11,padding:"2px 8px",borderRadius:20}}>🍅{tmpl.estimatedPomodoros}</span>}
                </div>
                {tmpl.subtasks?.length>0 && (
                  <div style={{marginBottom:12}}>
                    <div style={{color:t.text3,fontSize:11,marginBottom:6}}>Subtasks ({tmpl.subtasks.length}):</div>
                    {tmpl.subtasks.slice(0,3).map((s,i)=><div key={i} style={{color:t.text2,fontSize:12,marginBottom:3}}>• {s.title}</div>)}
                    {tmpl.subtasks.length>3 && <div style={{color:t.text3,fontSize:11}}>+{tmpl.subtasks.length-3} more</div>}
                  </div>
                )}
                <Btn onClick={()=>applyTemplate(tmpl._id)} style={{width:"100%",justifyContent:"center"}}>
                  <Icon n="plus" size={14}/> Use Template
                </Btn>
              </Card>
            ))}
          </div>
      }
      {showForm && <TaskModal task={editTmpl} token={token} onClose={()=>{setShowForm(false);setEditTmpl(null);}} onSave={()=>{fetch();showToast("Template saved!");}}/>}
    </div>
  );
}

// ─── Weekly Review Page ───────────────────────────────────────────
function WeeklyReviewPage() {
  const { token } = useAuth();
  const { t } = useTheme();
  const [report, setReport] = useState(null);
  const [incomplete, setIncomplete] = useState([]);
  const [weeklyGoal, setWeeklyGoal] = useState(20);
  const [goalSaved, setGoalSaved] = useState(false);

  useEffect(()=>{
    api("/dashboard/weekly-report","GET",null,token).then(setReport).catch(()=>{});
    api("/tasks?completed=false","GET",null,token).then(setIncomplete).catch(()=>{});
  },[token]);

  const saveGoal = async () => {
    await api("/dashboard/weekly-goal","POST",{target:weeklyGoal},token);
    api("/dashboard/weekly-report","GET",null,token).then(setReport);
    setGoalSaved(true); setTimeout(()=>setGoalSaved(false),2000);
  };

  const reschedule = async (taskId, days) => {
    const d = new Date(); d.setDate(d.getDate()+days);
    await api(`/tasks/${taskId}`,"PUT",{ dueDate: d.toISOString() },token);
    api("/tasks?completed=false","GET",null,token).then(setIncomplete);
  };

  const now = new Date();
  const dayOfWeek = now.getDay();
  const weekStart = new Date(now); weekStart.setDate(now.getDate()-dayOfWeek);
  const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate()+6);

  return (
    <div style={{padding:28}}>
      <PageHeader title="Weekly Review" subtitle={`Week of ${weekStart.toLocaleDateString()} – ${weekEnd.toLocaleDateString()}`}/>

      {/* Summary cards */}
      {report && (
        <div style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:20}}>
          <StatCard label="This Week" value={report.thisWeekCompleted} icon="check" color="#22c55e"/>
          <StatCard label="Last Week" value={report.lastWeekCompleted} icon="tasks" color="#a78bfa"/>
          <StatCard label="Change" value={`${report.improvement>=0?"+":""}${report.improvement}%`} icon="chart" color={report.improvement>=0?"#22c55e":"#ef4444"}/>
          <StatCard label="Focus Hours" value={`${(report.focusMinutesThisWeek/60).toFixed(1)}h`} icon="pom" color="#3b82f6"/>
        </div>
      )}

      {/* Set next week goal */}
      <Card style={{marginBottom:20}}>
        <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:12}}>🎯 Set Goal for Next Week</div>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <span style={{color:t.text2,fontSize:13}}>Complete</span>
          <input type="number" min={1} max={200} value={weeklyGoal} onChange={e=>setWeeklyGoal(parseInt(e.target.value)||20)}
            style={{width:70,padding:"8px",background:t.input,border:`1px solid ${t.border}`,borderRadius:8,color:t.text,outline:"none",textAlign:"center",fontFamily:"inherit",fontSize:14}}/>
          <span style={{color:t.text2,fontSize:13}}>tasks next week</span>
          <Btn onClick={saveGoal} size="sm">{goalSaved?"✅ Saved!":"Save Goal"}</Btn>
        </div>
      </Card>

      {/* Pending tasks to reschedule */}
      <Card>
        <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:4}}>📋 Incomplete Tasks — Reschedule</div>
        <div style={{color:t.text3,fontSize:12,marginBottom:14}}>These tasks weren't completed. Move them to the right time.</div>
        {incomplete.length===0
          ? <div style={{textAlign:"center",padding:"20px 0"}}>
              <div style={{fontSize:40,marginBottom:8}}>🎉</div>
              <div style={{color:"#22c55e",fontWeight:600}}>All tasks completed! Amazing week!</div>
            </div>
          : incomplete.map(task=>(
            <div key={task._id} style={{display:"flex",alignItems:"center",gap:10,padding:"12px 14px",background:t.input,borderRadius:12,marginBottom:8}}>
              <div style={{flex:1}}>
                <div style={{color:t.text,fontSize:13,fontWeight:600}}>{task.title}</div>
                <div style={{color:t.text3,fontSize:11}}>{task.category} · {PRIORITY[task.priority]?.label}</div>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button onClick={()=>reschedule(task._id,1)} style={{padding:"4px 8px",background:"rgba(167,139,250,0.15)",border:"none",borderRadius:6,color:"#a78bfa",cursor:"pointer",fontSize:11,fontWeight:600}}>Tomorrow</button>
                <button onClick={()=>reschedule(task._id,7)} style={{padding:"4px 8px",background:"rgba(59,130,246,0.15)",border:"none",borderRadius:6,color:"#3b82f6",cursor:"pointer",fontSize:11,fontWeight:600}}>Next Week</button>
              </div>
            </div>
          ))
        }
      </Card>

      {/* Reflection tips */}
      <Card style={{marginTop:20,background:"rgba(167,139,250,0.05)"}}>
        <div style={{color:t.accent,fontWeight:600,fontSize:14,marginBottom:10}}>💭 Weekly Reflection Prompts</div>
        {["What did I accomplish this week that I'm proud of?","What slowed me down? How can I remove those blockers?","Which habits need more consistency?","What's my #1 priority for next week?"].map((q,i)=>(
          <div key={i} style={{padding:"10px 14px",background:t.input,borderRadius:10,marginBottom:8,color:t.text2,fontSize:13}}>
            {i+1}. {q}
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── Settings Page ────────────────────────────────────────────────
// ─── Settings Page ────────────────────────────────────────────────
function SettingsPage({ showToast }) {
  const { token, user, updateUser, logout } = useAuth();
  const { t, theme, toggleTheme } = useTheme();

  const [name, setName]   = useState(user?.name||"");
  const [phone, setPhone] = useState(user?.phone||"");
  const [emailReminders, setEmailReminders] = useState(user?.emailReminders??true);
  const [reminderFrequency, setReminderFrequency] = useState(user?.reminderFrequency||"1hour");
  const [telegramChatId, setTelegramChatId] = useState(user?.telegramChatId||"");
  const [telegramReminders, setTelegramReminders] = useState(user?.telegramReminders||false);

  const [curPw, setCurPw]   = useState("");
  const [newPw, setNewPw]   = useState("");
  const [confPw, setConfPw] = useState("");

  const [wsName, setWsName]   = useState("");
  const [wsIcon, setWsIcon]   = useState("📁");
  const [showWsForm, setShowWsForm] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  // Shared input style — computed once, not re-created
  const iStyle = { width:"100%", boxSizing:"border-box", padding:"9px 12px", background:t.input, border:"1px solid "+t.border, borderRadius:8, color:t.text, fontSize:13, outline:"none", fontFamily:"inherit" };
  const lStyle = { color:t.text3, fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:0.8, display:"block", marginBottom:5 };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const u = await api("/auth/profile","PUT",{ name, phone, emailReminders, reminderFrequency, telegramChatId, telegramReminders },token);
      updateUser(u); showToast("Profile saved!");
    } catch(e) { showToast(e.message,"error"); } finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (newPw !== confPw) { showToast("Passwords don't match","error"); return; }
    if (newPw.length < 6) { showToast("Password must be at least 6 chars","error"); return; }
    try {
      await api("/auth/change-password","PUT",{ currentPassword:curPw, newPassword:newPw },token);
      setCurPw(""); setNewPw(""); setConfPw("");
      showToast("Password changed!");
    } catch(e) { showToast(e.message,"error"); }
  };

  const addWorkspace = async () => {
    if (!wsName.trim()) return;
    try {
      const ws = await api("/auth/workspace","POST",{ name:wsName, icon:wsIcon, color:"#a78bfa" },token);
      updateUser({ ...user, workspaces: ws });
      setWsName(""); setWsIcon("📁"); setShowWsForm(false);
      showToast("Workspace added!");
    } catch(e) { showToast(e.message,"error"); }
  };

  const exportData = async () => {
    setExportLoading(true);
    try {
      const data = await api("/auth/export","GET",null,token);
      const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = "taskflow-backup-"+new Date().toISOString().split("T")[0]+".json";
      a.click(); URL.revokeObjectURL(url);
      showToast("Data exported!");
    } catch(e) { showToast(e.message,"error"); } finally { setExportLoading(false); }
  };

  const deleteAccount = async () => {
    if (!window.confirm("Delete your account and ALL data permanently? This cannot be undone!")) return;
    try { await api("/auth/account","DELETE",null,token); logout(); }
    catch(e) { showToast(e.message,"error"); }
  };

  // Local Section component — receives t as prop so NO useTheme() inside
  const Sec = ({ title, children }) => (
    <SettingsSection title={title} t={t}>{children}</SettingsSection>
  );

  return (
    <div style={{ padding:28, maxWidth:700 }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ color:t.text, margin:0, fontSize:22, fontWeight:800 }}>Settings</h1>
        <p style={{ color:t.text3, margin:"4px 0 0", fontSize:13 }}>Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <Sec title="👤 Profile">
        <div style={{ marginBottom:12 }}>
          <label style={lStyle}>Full Name</label>
          <input value={name} onChange={e=>setName(e.target.value)} style={iStyle} placeholder="Your name"/>
        </div>
        <div style={{ marginBottom:12 }}>
          <label style={lStyle}>Email</label>
          <input value={user?.email||""} disabled style={{...iStyle,opacity:0.6}}/>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={lStyle}>Phone</label>
          <input value={phone} onChange={e=>setPhone(e.target.value)} style={iStyle} placeholder="+91 ..."/>
        </div>
        <button onClick={saveProfile} disabled={saving}
          style={{ padding:"10px 20px", background:"linear-gradient(135deg,#a78bfa,#7c3aed)", border:"none", borderRadius:10, color:"white", fontWeight:600, cursor:"pointer", fontSize:14 }}>
          {saving?"Saving...":"Save Profile"}
        </button>
      </Sec>

      {/* Appearance */}
      <Sec title="🎨 Appearance">
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ color:t.text2, fontSize:13 }}>Theme: <strong>{theme==="dark"?"Dark":"Light"}</strong></span>
          <button onClick={toggleTheme}
            style={{ padding:"8px 16px", background:t.input, border:"1px solid "+t.border, borderRadius:8, color:t.text2, cursor:"pointer", fontSize:13 }}>
            {theme==="dark"?"☀️ Switch to Light":"🌙 Switch to Dark"}
          </button>
        </div>
      </Sec>

      {/* Email Reminders */}
      <Sec title="📧 Email Reminders">
        <label style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer", color:t.text, fontSize:14, marginBottom:12 }}>
          <input type="checkbox" checked={emailReminders} onChange={e=>setEmailReminders(e.target.checked)} style={{ accentColor:"#a78bfa", width:16, height:16 }}/>
          Enable email reminders
        </label>
        {emailReminders && (
          <div style={{ marginBottom:12 }}>
            <label style={lStyle}>Default Frequency</label>
            <select value={reminderFrequency} onChange={e=>setReminderFrequency(e.target.value)} style={iStyle}>
              <option value="30min">Every 30 minutes</option>
              <option value="1hour">Every 1 hour</option>
              <option value="2hours">Every 2 hours</option>
              <option value="morning">Morning only</option>
              <option value="evening">Evening only</option>
            </select>
          </div>
        )}
        <div style={{ background:"rgba(167,139,250,0.05)", borderRadius:10, padding:"10px 14px", fontSize:12, color:t.text3, marginBottom:12 }}>
          ☀️ Morning summary: 8:00 AM daily &nbsp;|&nbsp; 🌙 Night summary: 10:00 PM daily
        </div>
        <button onClick={saveProfile} disabled={saving}
          style={{ padding:"10px 20px", background:"linear-gradient(135deg,#a78bfa,#7c3aed)", border:"none", borderRadius:10, color:"white", fontWeight:600, cursor:"pointer", fontSize:14 }}>
          {saving?"Saving...":"Save"}
        </button>
      </Sec>

      {/* Telegram */}
      <Sec title="📱 Telegram Reminders (Free)">
        <div style={{ background:"rgba(59,130,246,0.08)", border:"1px solid rgba(59,130,246,0.2)", borderRadius:10, padding:"12px 14px", marginBottom:14, fontSize:12, color:t.text2 }}>
          <strong style={{ color:"#3b82f6" }}>Setup:</strong><br/>
          1. Open Telegram → search your bot name<br/>
          2. Send <code style={{ background:t.input, padding:"1px 5px", borderRadius:4 }}>/start</code> → copy your Chat ID<br/>
          3. Paste below and enable Telegram reminders
        </div>
        <div style={{ marginBottom:12 }}>
          <label style={lStyle}>Telegram Chat ID</label>
          <input value={telegramChatId} onChange={e=>setTelegramChatId(e.target.value)} placeholder="e.g. 123456789" style={iStyle}/>
        </div>
        <label style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer", color:t.text, fontSize:14, marginBottom:14 }}>
          <input type="checkbox" checked={telegramReminders} onChange={e=>setTelegramReminders(e.target.checked)} style={{ accentColor:"#3b82f6", width:16, height:16 }}/>
          Enable Telegram reminders
        </label>
        <div style={{ color:t.text3, fontSize:12, marginBottom:12 }}>
          Commands: <code style={{ background:t.input, padding:"1px 5px", borderRadius:4 }}>/tasks</code> &nbsp;
          <code style={{ background:t.input, padding:"1px 5px", borderRadius:4 }}>DONE {"<task name>"}</code>
        </div>
        <button onClick={saveProfile} disabled={saving}
          style={{ padding:"10px 20px", background:"linear-gradient(135deg,#a78bfa,#7c3aed)", border:"none", borderRadius:10, color:"white", fontWeight:600, cursor:"pointer", fontSize:14 }}>
          {saving?"Saving...":"Save Telegram Settings"}
        </button>
      </Sec>

      {/* Workspaces */}
      <Sec title="🗂️ Workspaces">
        <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:12 }}>
          {user?.workspaces?.map(ws=>(
            <div key={ws.id||ws._id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", background:t.input, borderRadius:10 }}>
              <span style={{ fontSize:20 }}>{ws.icon}</span>
              <span style={{ color:t.text, fontSize:14, fontWeight:600 }}>{ws.name}</span>
              <div style={{ width:12, height:12, borderRadius:"50%", background:ws.color||"#a78bfa", marginLeft:"auto" }}/>
            </div>
          ))}
        </div>
        {showWsForm ? (
          <div style={{ background:t.input, borderRadius:12, padding:14, marginBottom:10 }}>
            <div style={{ marginBottom:10 }}>
              <label style={lStyle}>Workspace Name</label>
              <input value={wsName} onChange={e=>setWsName(e.target.value)} placeholder="e.g. Side Project" style={iStyle}/>
            </div>
            <div style={{ display:"flex", gap:6, marginBottom:10 }}>
              {["📁","🏠","💼","🎓","💪","🎨","🔬","🚀"].map(ico=>(
                <button key={ico} onClick={()=>setWsIcon(ico)}
                  style={{ width:34, height:34, fontSize:16, border:"2px solid "+(wsIcon===ico?"#a78bfa":"transparent"), borderRadius:8, background:"rgba(255,255,255,0.05)", cursor:"pointer" }}>
                  {ico}
                </button>
              ))}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>setShowWsForm(false)} style={{ flex:1, padding:"8px", background:t.input, border:"1px solid "+t.border, borderRadius:8, color:t.text2, cursor:"pointer" }}>Cancel</button>
              <button onClick={addWorkspace} style={{ flex:2, padding:"8px", background:"linear-gradient(135deg,#a78bfa,#7c3aed)", border:"none", borderRadius:8, color:"white", fontWeight:600, cursor:"pointer" }}>Add</button>
            </div>
          </div>
        ) : (
          <button onClick={()=>setShowWsForm(true)}
            style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 16px", background:t.input, border:"1px solid "+t.border, borderRadius:8, color:t.text2, cursor:"pointer", fontSize:13 }}>
            <Icon n="plus" size={14}/> Add Workspace
          </button>
        )}
      </Sec>

      {/* Change Password */}
      <Sec title="🔒 Change Password">
        <div style={{ marginBottom:12 }}>
          <label style={lStyle}>Current Password</label>
          <input type="password" value={curPw} onChange={e=>setCurPw(e.target.value)} style={iStyle}/>
        </div>
        <div style={{ marginBottom:12 }}>
          <label style={lStyle}>New Password</label>
          <input type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} style={iStyle}/>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={lStyle}>Confirm New Password</label>
          <input type="password" value={confPw} onChange={e=>setConfPw(e.target.value)} style={iStyle}/>
        </div>
        <button onClick={changePassword}
          style={{ padding:"10px 20px", background:"linear-gradient(135deg,#a78bfa,#7c3aed)", border:"none", borderRadius:10, color:"white", fontWeight:600, cursor:"pointer", fontSize:14 }}>
          Change Password
        </button>
      </Sec>

      {/* Data & Privacy */}
      <Sec title="📤 Data & Privacy">
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:16 }}>
          <button onClick={exportData} disabled={exportLoading}
            style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 20px", background:t.input, border:"1px solid "+t.border, borderRadius:10, color:t.text2, cursor:"pointer", fontSize:14 }}>
            <Icon n="export" size={15}/>{exportLoading?"Exporting...":"Export All Data (JSON)"}
          </button>
        </div>
        <div style={{ background:"rgba(239,68,68,0.05)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:12, padding:"14px 16px" }}>
          <div style={{ color:"#ef4444", fontWeight:600, fontSize:14, marginBottom:6 }}>⚠️ Danger Zone</div>
          <div style={{ color:t.text3, fontSize:12, marginBottom:10 }}>Permanently deletes your account and all data. Cannot be undone.</div>
          <button onClick={deleteAccount}
            style={{ padding:"10px 20px", background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:10, color:"#ef4444", cursor:"pointer", fontSize:14, fontWeight:600 }}>
            Delete My Account
          </button>
        </div>
      </Sec>
    </div>
  );
}
