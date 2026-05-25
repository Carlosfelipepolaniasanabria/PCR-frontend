"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Leaf, LayoutDashboard, PlusCircle, FileText, Users,
  Trophy, Target, Zap, Droplet, Flame, Recycle, Bike,
  ArrowRight, ShieldCheck, BarChart3, TrendingUp, Clock,
  CheckCircle2, AlertCircle, LogOut, ChevronRight,
  Activity, Layers
} from "lucide-react";

type Reto = {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: "Agua" | "Energía" | "Gas" | "Reciclaje" | "Movilidad";
  tipo: "Reducción" | "Límite" | "Manual" | "Mixto";
  meta: string;
  unidad: string;
  fecha_inicio: string;
  fecha_fin: string;
  puntos: number;
  estado: "Programado" | "Activo" | "Finalizado";
  creado_por: string;
};

const getCategoryIcon = (cat: string) => {
  const map: any = {
    Agua: <Droplet className="h-4 w-4 text-blue-400" />,
    Energía: <Zap className="h-4 w-4 text-amber-400" />,
    Gas: <Flame className="h-4 w-4 text-orange-400" />,
    Reciclaje: <Recycle className="h-4 w-4 text-emerald-400" />,
    Movilidad: <Bike className="h-4 w-4 text-violet-400" />,
  };

  return map[cat] ?? <Leaf className="h-4 w-4 text-emerald-400" />;
};

const statusStyle: any = {
  Activo: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
  Programado: "bg-sky-500/20 text-sky-300 border border-sky-500/30",
  Finalizado: "bg-slate-500/20 text-slate-400 border border-slate-500/30",
};

const formatDate = (d: string) =>
  d
    ? new Date(`${d}T00:00:00`).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
      })
    : "—";

export default function AdminDashboard() {
  const router = useRouter();

  const [admin, setAdmin] = useState<any>(null);
  const [retos, setRetos] = useState<Reto[]>([]);
  const [loading, setLoading] = useState(true);
  const [animIn, setAnimIn] = useState(false);
  const [validando, setValidando] = useState(true);

  useEffect(() => {
    const user = window.localStorage.getItem("usuario");

    if (!user) {
      router.push("/");
      return;
    }

    const parsed = JSON.parse(user);

    const rolUsuario = String(parsed.rol || "")
      .trim()
      .toLowerCase();

    if (rolUsuario !== "admin") {
      router.push("/");
      return;
    }

    setAdmin({
      ...parsed,
      name: parsed.nombres || "Admin",
      role: rolUsuario,
    });

    setValidando(false);
  }, [router]);

  useEffect(() => {
    const fetchRetos = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/retos");

        if (res.ok) {
          const data = await res.json();
          setRetos(Array.isArray(data) ? data : []);
        } else {
          setRetos([]);
        }
      } catch (error) {
        setRetos([]);
      } finally {
        setLoading(false);
        setTimeout(() => setAnimIn(true), 50);
      }
    };

    fetchRetos();
  }, []);

  const cerrarSesion = () => {
    window.localStorage.removeItem("usuario");
    router.push("/");
  };

  const stats = {
    total: retos.length,
    activos: retos.filter((r) => r.estado === "Activo").length,
    programados: retos.filter((r) => r.estado === "Programado").length,
    finalizados: retos.filter((r) => r.estado === "Finalizado").length,
    puntosTotales: retos.reduce((acc, r) => acc + (r.puntos || 0), 0),
  };

  const recentRetos = [...retos].slice(0, 5);

  if (validando) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] text-white flex items-center justify-center">
        Validando acceso...
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white font-sans">

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-emerald-600/10 blur-[120px]" />
        <div className="absolute top-1/2 -right-32 w-[400px] h-[400px] rounded-full bg-teal-500/8 blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] rounded-full bg-cyan-600/6 blur-[80px]" />
      </div>

      <aside className="fixed left-0 top-0 h-full w-64 border-r border-white/5 bg-white/[0.03] backdrop-blur-xl z-30 flex flex-col">
        <div className="px-6 py-7 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/20 border border-emerald-500/30 p-2 rounded-xl">
              <Leaf className="h-5 w-5 text-emerald-400" />
            </div>

            <div>
              <h1 className="font-bold text-white text-lg tracking-tight">
                EcoHabits
              </h1>
              <p className="text-xs text-emerald-400/70 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" /> Panel Admin
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {[
            {
              icon: <LayoutDashboard className="h-4 w-4" />,
              label: "Inicio",
              href: "/dashboard/admin/principal",
              active: true,
            },
            {
              icon: <Target className="h-4 w-4" />,
              label: "Retos",
              href: "/dashboard/admin/ranking",
            },
            {
              icon: <FileText className="h-4 w-4" />,
              label: "Contenido",
              href: "/dashboard/admin/info",
            },
            {
              icon: <Users className="h-4 w-4" />,
              label: "Usuarios",
              href: "/dashboard/admin/usuarios",
            },
            {
              icon: <BarChart3 className="h-4 w-4" />,
              label: "Estadísticas",
              href: "/dashboard/admin/estadisticas",
            },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                item.active
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.icon}
              {item.label}
              {item.active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </Link>
          ))}
        </nav>

        <div className="px-4 py-5 border-t border-white/5">
          <div className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-3">
            <div className="h-9 w-9 rounded-full bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-sm">
              {admin.name?.[0] ?? "A"}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {admin.name}
              </p>
              <p className="text-xs text-slate-500">Administrador</p>
            </div>

            <button
              onClick={cerrarSesion}
              className="text-slate-500 hover:text-red-400 transition"
              title="Cerrar sesión"
              type="button"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className="pl-64 min-h-screen">
        <div
          className={`max-w-5xl mx-auto px-8 py-10 transition-all duration-700 ${
            animIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <div className="mb-10">
            <div className="flex items-center gap-2 text-emerald-400/60 text-sm mb-3">
              <Activity className="h-3.5 w-3.5" />
              <span>Panel de administración</span>
            </div>

            <h2 className="text-4xl font-bold text-white tracking-tight">
              Bienvenido, {admin.name?.split(" ")[0]} 👋
            </h2>

            <p className="text-slate-400 mt-2 text-lg">
              Gestiona los retos y el contenido de la plataforma EcoHabits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
            <Link href="/dashboard/admin/ranking">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600/30 to-teal-600/20 border border-emerald-500/30 p-7 cursor-pointer hover:border-emerald-400/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/10">
                <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Target className="h-36 w-36 text-emerald-400" />
                </div>

                <div className="relative z-10">
                  <div className="bg-emerald-500/20 border border-emerald-500/30 p-3 rounded-xl w-fit mb-5">
                    <PlusCircle className="h-7 w-7 text-emerald-400" />
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">
                    Crear Reto
                  </h3>

                  <p className="text-slate-400 text-sm leading-relaxed">
                    Diseña nuevos retos ambientales para que los usuarios los completen.
                  </p>

                  <div className="flex items-center gap-2 mt-5 text-emerald-400 font-semibold text-sm">
                    Crear nuevo reto <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/dashboard/admin/info/nueva">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-600/30 to-cyan-600/20 border border-sky-500/30 p-7 cursor-pointer hover:border-sky-400/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-sky-500/10">
                <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <FileText className="h-36 w-36 text-sky-400" />
                </div>

                <div className="relative z-10">
                  <div className="bg-sky-500/20 border border-sky-500/30 p-3 rounded-xl w-fit mb-5">
                    <FileText className="h-7 w-7 text-sky-400" />
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">
                    Añadir Información
                  </h3>

                  <p className="text-slate-400 text-sm leading-relaxed">
                    Publica artículos y contenido educativo sobre sostenibilidad.
                  </p>

                  <div className="flex items-center gap-2 mt-5 text-sky-400 font-semibold text-sm">
                    Publicar contenido <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>
          </div>

          <div className="mb-10">
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              Resumen general
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  label: "Retos totales",
                  value: stats.total,
                  icon: <Layers className="h-5 w-5" />,
                },
                {
                  label: "Activos ahora",
                  value: stats.activos,
                  icon: <CheckCircle2 className="h-5 w-5" />,
                },
                {
                  label: "Programados",
                  value: stats.programados,
                  icon: <Clock className="h-5 w-5" />,
                },
                {
                  label: "Pts. en juego",
                  value: stats.puntosTotales.toLocaleString("es-CO"),
                  icon: <Trophy className="h-5 w-5" />,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border bg-emerald-500/10 border-emerald-500/20 p-5"
                >
                  <div className="text-emerald-400 mb-3">{stat.icon}</div>
                  <p className="text-2xl font-bold text-emerald-300">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-400" />
                Retos recientes
              </h3>

              <Link
                href="/dashboard/admin/retos"
                className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition"
              >
                Ver todos <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
              {loading ? (
                <div className="p-10 text-center text-slate-500">
                  Cargando retos...
                </div>
              ) : recentRetos.length === 0 ? (
                <div className="p-10 text-center">
                  <AlertCircle className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">
                    No hay retos creados todavía.
                  </p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="text-left px-5 py-4">Reto</th>
                      <th className="text-left px-4 py-4 hidden md:table-cell">
                        Categoría
                      </th>
                      <th className="text-left px-4 py-4 hidden md:table-cell">
                        Periodo
                      </th>
                      <th className="text-center px-4 py-4">Estado</th>
                      <th className="text-right px-5 py-4">Puntos</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentRetos.map((reto) => (
                      <tr
                        key={reto.id}
                        className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">
                            {reto.nombre}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {reto.tipo}
                          </p>
                        </td>

                        <td className="px-4 py-4 hidden md:table-cell">
                          <span className="flex items-center gap-2 text-slate-300">
                            {getCategoryIcon(reto.categoria)}
                            {reto.categoria}
                          </span>
                        </td>

                        <td className="px-4 py-4 hidden md:table-cell text-slate-400">
                          {formatDate(reto.fecha_inicio)} → {formatDate(reto.fecha_fin)}
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                              statusStyle[reto.estado]
                            }`}
                          >
                            {reto.estado}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <span className="font-bold text-emerald-400">
                            +{reto.puntos}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}