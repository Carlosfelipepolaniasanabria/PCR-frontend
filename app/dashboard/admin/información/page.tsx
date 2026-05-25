"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Leaf, Home, BarChart3, Target, Droplet, Zap, Flame, Recycle,
  Bike, Award, Clock, CheckCircle2, X, UserPlus, Trophy,
  TrendingDown, Gauge, ClipboardCheck, CheckSquare, Calendar,
  AlertTriangle, Check, LogIn
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type ChallengeCategory = "Agua" | "Energía" | "Gas" | "Reciclaje" | "Movilidad";
type ChallengeType = "Reducción" | "Límite" | "Manual" | "Mixto";
type ChallengeStatus = "Programado" | "Activo" | "Finalizado";

type Reto = {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: ChallengeCategory;
  tipo: ChallengeType;
  meta: string;
  unidad: string;
  fecha_inicio: string;
  fecha_fin: string;
  puntos: number;
  estado: ChallengeStatus;
};

type JoinedChallenge = {
  retoId: number;
  manualDays: number;
  completed: boolean;
  awarded: boolean;
};

// ─── Demo data (fallback) ─────────────────────────────────────────────────────
const DEMO_RETOS: Reto[] = [
  {
    id: 1, nombre: "Ahorro de agua en el hogar", descripcion: "Reduce tu consumo de agua en un 20% este mes comparado con el anterior.",
    categoria: "Agua", tipo: "Reducción", meta: "20", unidad: "%",
    fecha_inicio: "2026-04-01", fecha_fin: "2026-04-30", puntos: 200, estado: "Activo",
  },
  {
    id: 2, nombre: "Semana sin carro", descripcion: "Utiliza medios alternativos de transporte durante 5 días seguidos.",
    categoria: "Movilidad", tipo: "Manual", meta: "5", unidad: "días",
    fecha_inicio: "2026-04-15", fecha_fin: "2026-05-15", puntos: 150, estado: "Activo",
  },
  {
    id: 3, nombre: "Límite energético mensual", descripcion: "Mantén tu consumo de energía por debajo de 100 kWh este mes.",
    categoria: "Energía", tipo: "Límite", meta: "100", unidad: "kWh",
    fecha_inicio: "2026-05-01", fecha_fin: "2026-05-31", puntos: 180, estado: "Programado",
  },
];

const userConsumption: any = {
  Agua: { previous: 28, current: 23 },
  Energía: { previous: 120, current: 92 },
  Gas: { previous: 24, current: 18 },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getCategoryIcon = (cat: string, size = "h-4 w-4") => {
  const map: any = {
    Agua: <Droplet className={`${size} text-blue-400`} />,
    Energía: <Zap className={`${size} text-amber-400`} />,
    Gas: <Flame className={`${size} text-orange-400`} />,
    Reciclaje: <Recycle className={`${size} text-emerald-400`} />,
    Movilidad: <Bike className={`${size} text-violet-400`} />,
  };
  return map[cat] ?? <Leaf className={`${size} text-emerald-400`} />;
};

const getCategoryBg: any = {
  Agua: "bg-blue-500/15 border-blue-500/25",
  Energía: "bg-amber-500/15 border-amber-500/25",
  Gas: "bg-orange-500/15 border-orange-500/25",
  Reciclaje: "bg-emerald-500/15 border-emerald-500/25",
  Movilidad: "bg-violet-500/15 border-violet-500/25",
};

const formatDate = (d: string) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short" }) : "—";

const getAutoProgress = (reto: Reto) => {
  const data = userConsumption[reto.categoria];
  if (!data) return { progress: 35, detail: "Valida con acciones del usuario.", completed: false };

  if (reto.tipo === "Reducción" || reto.tipo === "Mixto") {
    const reduction = Math.max(0, ((data.previous - data.current) / data.previous) * 100);
    const goal = Number(reto.meta) || 1;
    return {
      progress: Math.min(100, Math.round((reduction / goal) * 100)),
      detail: `Has reducido ${reduction.toFixed(1)}% de una meta de ${goal}%.`,
      completed: reduction >= goal,
    };
  }
  if (reto.tipo === "Límite") {
    const limit = Number(reto.meta) || 1;
    const progress = data.current <= limit ? 100 : Math.max(0, Math.round((limit / data.current) * 100));
    return {
      progress,
      detail: `Consumo actual: ${data.current}. Límite: ${limit} ${reto.unidad}.`,
      completed: data.current <= limit,
    };
  }
  return { progress: 0, detail: "Registra tus días para completar el reto.", completed: false };
};

const rankingUsers = [
  { name: "Nicol", points: 1750, level: "Eco Líder" },
  { name: "Carlos", points: 1390, level: "Ahorrista" },
  { name: "Ana", points: 1180, level: "Recicladora" },
  { name: "Luis", points: 960, level: "Explorador" },
];

// ─── Component ─────────────────────────────────────────────────────────────────
export default function RetosPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [retos, setRetos] = useState<Reto[]>([]);
  const [joined, setJoined] = useState<JoinedChallenge[]>([]);
  const [points, setPoints] = useState(0);
  const [tab, setTab] = useState<"mis-retos" | "disponibles" | "ranking">("disponibles");
  const [toast, setToast] = useState("");
  const [authRequired, setAuthRequired] = useState(false);

  // ── Auth check ────────────────────────────────────────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem("ecohabitsUser");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      const jKey = `ecohabits_challenges_${parsed.email}`;
      const pKey = `ecohabits_points_${parsed.email}`;
      const sj = localStorage.getItem(jKey);
      const sp = localStorage.getItem(pKey);
      if (sj) setJoined(JSON.parse(sj));
      if (sp) setPoints(Number(sp));
    }
  }, []);

  // ── Load challenges ───────────────────────────────────────────────────────
  useEffect(() => {
    const loadRetos = async () => {
      try {
        const res = await fetch("/api/retos");
        if (res.ok) { setRetos(await res.json()); return; }
      } catch (_) {}
      // Fallback: merge admin-created + demo
      const adminStored = localStorage.getItem("ecohabits_admin_retos");
      const adminRetos = adminStored ? JSON.parse(adminStored) : [];
      setRetos([...adminRetos, ...DEMO_RETOS]);
    };
    loadRetos();
  }, []);

  // ── Persist ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user?.email) return;
    localStorage.setItem(`ecohabits_challenges_${user.email}`, JSON.stringify(joined));
  }, [joined]);

  useEffect(() => {
    if (!user?.email) return;
    localStorage.setItem(`ecohabits_points_${user.email}`, String(points));
  }, [points]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  // ── Challenge actions (require login) ─────────────────────────────────────
  const requireAuth = (action: () => void) => {
    if (!user) { setAuthRequired(true); return; }
    action();
  };

  const joinChallenge = (reto: Reto) => requireAuth(() => {
    if (joined.some(j => j.retoId === reto.id)) { notify("🌱 Ya participas en este reto."); return; }
    setJoined(prev => [...prev, { retoId: reto.id, manualDays: 0, completed: false, awarded: false }]);
    setTab("mis-retos");
    notify(`🌱 ¡Te uniste a: ${reto.nombre}!`);
  });

  const leaveChallenge = (retoId: number) => requireAuth(() => {
    setJoined(prev => prev.filter(j => j.retoId !== retoId));
    notify("Reto eliminado de tu lista.");
  });

  const markDay = (reto: Reto) => requireAuth(() => {
    const required = Math.max(1, Number(reto.meta) || 5);
    setJoined(prev => prev.map(item => {
      if (item.retoId !== reto.id) return item;
      const next = Math.min(required, item.manualDays + 1);
      return { ...item, manualDays: next, completed: next >= required };
    }));
    const current = joined.find(j => j.retoId === reto.id);
    const next = Math.min(Math.max(1, Number(reto.meta) || 5), (current?.manualDays ?? 0) + 1);
    if (next >= Math.max(1, Number(reto.meta) || 5)) notify("🏆 ¡Completaste los días! Verifica el reto.");
    else notify(`✅ Día ${next} marcado.`);
  });

  const verifyChallenge = (reto: Reto) => requireAuth(() => {
    const auto = getAutoProgress(reto);
    const j = joined.find(jj => jj.retoId === reto.id);
    if (j?.awarded) { notify("✅ Ya reclamaste los puntos de este reto."); return; }
    const required = Math.max(1, Number(reto.meta) || 5);
    const manualOk = reto.tipo === "Manual" && (j?.manualDays ?? 0) >= required;
    const autoOk = reto.tipo !== "Manual" && auto.completed;
    if (manualOk || autoOk) {
      setJoined(prev => prev.map(jj => jj.retoId === reto.id ? { ...jj, completed: true, awarded: true } : jj));
      setPoints(p => p + reto.puntos);
      notify(`🏆 ¡Reto completado! +${reto.puntos} pts`);
    } else {
      notify("⚠ Aún no cumples la meta. Sigue avanzando.");
    }
  });

  const activeRetos = retos.filter(r => joined.some(j => j.retoId === r.id));
  const availableRetos = retos.filter(r => r.estado !== "Finalizado" && !joined.some(j => j.retoId === r.id));

  return (
    <div className="min-h-screen bg-[#0b1120] text-white font-sans">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full bg-emerald-700/10 blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-teal-700/8 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-white/5 bg-[#0b1120]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/20 border border-emerald-500/30 p-1.5 rounded-xl">
              <Leaf className="h-4 w-4 text-emerald-400" />
            </div>
            <span className="font-bold text-white">EcoHabits</span>
          </div>
          <nav className="hidden md:flex items-center gap-5">
            {[
              { icon: <Home className="h-4 w-4" />, label: "Inicio", href: "/" },
              { icon: <BarChart3 className="h-4 w-4" />, label: "Dashboard", href: "/dashboard" },
              { icon: <Target className="h-4 w-4" />, label: "Retos", href: "/dashboard/retos", active: true },
            ].map(n => (
              <Link key={n.label} href={n.href} className={`flex items-center gap-2 text-sm font-medium transition ${n.active ? "text-emerald-400" : "text-slate-400 hover:text-white"}`}>
                {n.icon} {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden md:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full text-sm">
                  <Award className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="font-bold text-emerald-300">{points.toLocaleString("es-CO")} pts</span>
                </div>
                <div className="h-9 w-9 rounded-full bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-sm">
                  {user.name?.[0] ?? "U"}
                </div>
              </>
            ) : (
              <Link href="/login" className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 transition text-white text-sm font-semibold px-4 py-2 rounded-xl">
                <LogIn className="h-4 w-4" /> Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Auth required modal */}
      {authRequired && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={() => setAuthRequired(false)}>
          <div className="bg-[#141d2e] border border-white/10 rounded-2xl p-8 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="bg-amber-500/15 border border-amber-500/25 rounded-xl p-4 flex items-center gap-3 mb-6">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
              <p className="text-sm text-amber-200">Debes iniciar sesión para participar en los retos.</p>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Regístrate para participar</h2>
            <p className="text-slate-400 text-sm mb-6">Crea una cuenta gratis para unirte a retos, ganar puntos y ver tu progreso.</p>
            <div className="flex flex-col gap-3">
              <Link href="/login" className="w-full text-center bg-emerald-600 hover:bg-emerald-500 transition text-white font-semibold py-3 rounded-xl text-sm">
                Iniciar sesión
              </Link>
              <Link href="/register" className="w-full text-center border border-white/10 hover:bg-white/5 transition text-slate-300 font-medium py-3 rounded-xl text-sm">
                Crear cuenta
              </Link>
              <button onClick={() => setAuthRequired(false)} className="text-slate-500 text-xs hover:text-slate-400 transition mt-1">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 animate-in fade-in slide-in-from-right-3 duration-300">
          <div className="bg-[#141d2e] border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3 shadow-xl">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="text-sm text-white">{toast}</span>
            <button onClick={() => setToast("")} className="text-slate-500 hover:text-white ml-2"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      <main className="relative z-10 max-w-5xl mx-auto px-5 py-10">

        {/* Hero */}
        {!user && (
          <div className="mb-8 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
              <p className="text-sm text-amber-200">Inicia sesión para unirte a los retos y acumular puntos.</p>
            </div>
            <Link href="/login" className="shrink-0 text-sm font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 transition">
              Iniciar sesión <LogIn className="h-4 w-4" />
            </Link>
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Retos Ambientales</h1>
          <p className="text-slate-400 mt-2">Completa retos ecológicos, reduce tu huella y sube en el ranking.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/5 border border-white/8 rounded-xl p-1 w-fit mb-8">
          {[
            { key: "mis-retos", label: `Mis Retos (${activeRetos.length})` },
            { key: "disponibles", label: `Disponibles (${availableRetos.length})` },
            { key: "ranking", label: "Ranking" },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t.key ? "bg-emerald-600 text-white shadow" : "text-slate-400 hover:text-white"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Mis Retos */}
        {tab === "mis-retos" && (
          <div className="space-y-4">
            {activeRetos.length === 0 ? (
              <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-2xl">
                <Target className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">No tienes retos activos todavía.</p>
                <button onClick={() => setTab("disponibles")} className="mt-4 text-emerald-400 text-sm hover:text-emerald-300 transition">
                  Ver retos disponibles →
                </button>
              </div>
            ) : activeRetos.map(reto => {
              const j = joined.find(jj => jj.retoId === reto.id);
              const auto = getAutoProgress(reto);
              const required = Math.max(1, Number(reto.meta) || 5);
              const progress = reto.tipo === "Manual"
                ? Math.round(((j?.manualDays ?? 0) / required) * 100)
                : auto.progress;
              const isComplete = j?.completed || j?.awarded;

              return (
                <div key={reto.id} className={`rounded-2xl border p-6 ${isComplete ? "border-emerald-500/30 bg-emerald-500/5" : "border-white/8 bg-white/[0.02]"}`}>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl border ${getCategoryBg[reto.categoria]}`}>
                            {getCategoryIcon(reto.categoria)}
                          </div>
                          <div>
                            <h3 className={`font-bold text-white ${isComplete ? "line-through opacity-60" : ""}`}>{reto.nombre}</h3>
                            <p className="text-xs text-slate-500">{reto.categoria} · {reto.tipo}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${isComplete ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-amber-500/15 text-amber-300 border border-amber-500/25"}`}>
                          {isComplete ? "Completado" : "En progreso"}
                        </span>
                      </div>

                      {reto.tipo === "Manual" ? (
                        <div>
                          <p className="text-sm text-slate-400 mb-3">Has marcado {j?.manualDays ?? 0} de {required} días</p>
                          <div className="flex flex-wrap gap-2">
                            {Array.from({ length: required }).map((_, i) => {
                              const done = i < (j?.manualDays ?? 0);
                              return (
                                <button
                                  key={i}
                                  onClick={() => !done && !isComplete && markDay(reto)}
                                  className={`flex flex-col items-center p-2 rounded-xl border w-14 h-14 text-xs transition ${done ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300" : "bg-white/5 border-white/10 text-slate-400 hover:border-emerald-500/30"}`}
                                >
                                  <span>Día {i + 1}</span>
                                  {done ? <CheckCircle2 className="h-4 w-4 mt-1" /> : <CheckSquare className="h-4 w-4 mt-1" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-sm text-slate-400">{auto.detail}</p>
                          <div className="flex justify-between text-xs font-medium mb-1">
                            <span className="text-slate-400">Progreso</span>
                            <span className="text-emerald-400">{progress}%</span>
                          </div>
                          <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col justify-between items-end border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6 min-w-[150px] gap-3">
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Recompensa</p>
                        <p className="text-xl font-bold text-emerald-400">+{reto.puntos} pts</p>
                      </div>
                      <div className="flex flex-col gap-2 w-full">
                        {reto.tipo === "Manual" && !isComplete && (
                          <button onClick={() => markDay(reto)} className="text-sm py-2 px-3 rounded-xl bg-white/8 border border-white/10 text-white hover:bg-white/12 transition font-medium">
                            Marcar día
                          </button>
                        )}
                        <button onClick={() => verifyChallenge(reto)} className="text-sm py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition flex items-center justify-center gap-2">
                          <Check className="h-3.5 w-3.5" /> Verificar
                        </button>
                        {!isComplete && (
                          <button onClick={() => leaveChallenge(reto.id)} className="text-xs text-slate-600 hover:text-red-400 transition text-center">
                            Abandonar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab: Disponibles */}
        {tab === "disponibles" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableRetos.length === 0 ? (
              <div className="col-span-2 text-center py-16 bg-white/[0.02] border border-white/5 rounded-2xl">
                <CheckCircle2 className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">¡Ya estás en todos los retos disponibles!</p>
              </div>
            ) : availableRetos.map(reto => (
              <div key={reto.id} className="bg-white/[0.02] border border-white/8 rounded-2xl p-5 hover:border-emerald-500/30 transition-all hover:bg-white/[0.04] group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-xl border ${getCategoryBg[reto.categoria]}`}>
                    {getCategoryIcon(reto.categoria)}
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
                    reto.estado === "Activo" ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                    : reto.estado === "Programado" ? "bg-sky-500/15 text-sky-300 border-sky-500/25"
                    : "bg-slate-500/15 text-slate-400 border-slate-500/25"
                  }`}>
                    {reto.estado}
                  </span>
                </div>
                <h3 className="font-bold text-white mb-1 group-hover:text-emerald-300 transition">{reto.nombre}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">{reto.descripcion}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 mb-5">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(reto.fecha_inicio)} – {formatDate(reto.fecha_fin)}</span>
                  <span className="flex items-center gap-1"><Target className="h-3 w-3" /> Meta: {reto.meta} {reto.unidad}</span>
                </div>
                <div className="flex justify-between items-center border-t border-white/5 pt-4">
                  <span className="font-bold text-emerald-400 flex items-center gap-1 text-sm"><Award className="h-4 w-4" /> +{reto.puntos} pts</span>
                  <button
                    onClick={() => joinChallenge(reto)}
                    className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> Unirme
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Ranking */}
        {tab === "ranking" && (
          <div className="bg-white/[0.02] border border-white/8 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Ranking Ecológico</h2>
                <p className="text-slate-500 text-sm">Los usuarios más sostenibles de la plataforma.</p>
              </div>
              <Trophy className="h-7 w-7 text-amber-400" />
            </div>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              {[
                { name: user ? "Tú" : "?", points: user ? points : 0, level: "Participante", medal: "🥇", bg: "bg-amber-500/10 border-amber-500/20" },
                ...rankingUsers.slice(0, 2).map((u, i) => ({ ...u, medal: i === 0 ? "🥈" : "🥉", bg: i === 0 ? "bg-slate-500/10 border-slate-500/20" : "bg-orange-500/10 border-orange-500/20" }))
              ].sort((a, b) => b.points - a.points).map((u, i) => (
                <div key={u.name} className={`rounded-xl border p-5 text-center ${u.bg}`}>
                  <p className="text-3xl mb-2">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</p>
                  <p className="font-bold text-white">{u.name}</p>
                  <p className="text-xs text-slate-400">{u.level}</p>
                  <p className="font-bold text-emerald-400 mt-2">{u.points} pts</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {[{ name: user ? "Tú" : "—", points: user ? points : 0, level: user?.level ?? "—" }, ...rankingUsers]
                .sort((a, b) => b.points - a.points)
                .map((u, i) => (
                <div key={u.name} className={`flex items-center justify-between rounded-xl border px-4 py-3 ${u.name === "Tú" ? "border-emerald-500/30 bg-emerald-500/5" : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"} transition`}>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500 font-bold w-6 text-sm">#{i + 1}</span>
                    <div className="h-8 w-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center font-bold text-xs">
                      {u.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.level}</p>
                    </div>
                  </div>
                  <span className="font-bold text-emerald-400 text-sm">{u.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}