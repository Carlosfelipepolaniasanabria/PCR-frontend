"use client";

import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext";

const API_URL = "http://localhost:8000/api/retos";

type Reto = {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  tipo: string;
  meta: string;
  unidad: string;
  fecha_inicio: string;
  fecha_fin: string;
  puntos: number;
  estado: string;
};

type RetoUsuario = {
  id: number;
  usuarioCorreo: string;
  retoId: number;
  dias_completados: number;
  completado: boolean;
  puntos_entregados: boolean;
  Reto?: Reto;
};

export default function RankingPage() {
  const { usuario, loading: loadingAuth } = useAuth();

  const [retos, setRetos] = useState<Reto[]>([]);
  const [misRetos, setMisRetos] = useState<RetoUsuario[]>([]);
  const [loading, setLoading] = useState(true);

  const retosUnidosIds = useMemo(() => {
    return new Set(misRetos.map((item) => item.retoId));
  }, [misRetos]);

  const cargarRetos = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Error obteniendo retos");
      }

      const data = await response.json();

      setRetos(data);
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar los retos",
      });
    } finally {
      setLoading(false);
    }
  };

  const cargarMisRetos = async () => {
    if (!usuario?.correo) return;

    try {
      const response = await fetch(
        `${API_URL}/usuario/${encodeURIComponent(usuario.correo)}`
      );

      if (!response.ok) {
        throw new Error("Error obteniendo retos del usuario");
      }

      const data = await response.json();

      setMisRetos(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    cargarRetos();
  }, []);

  useEffect(() => {
    if (usuario?.correo) {
      cargarMisRetos();
    }
  }, [usuario?.correo]);

  const handleUnirse = async (retoId: number) => {
    if (!usuario?.correo) {
      Swal.fire({
        icon: "warning",
        title: "Inicia sesión",
        text: "Debes iniciar sesión para unirte a un reto",
      });
      return;
    }

    try {
      const res = await fetch(`${API_URL}/unirse`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          correo: usuario.correo,
          retoId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "warning",
          title: "Aviso",
          text: data.mensaje || "No te pudiste unir al reto",
        });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Te uniste al reto",
        text: "Ahora puedes empezar a completar tus días.",
        timer: 1600,
        showConfirmButton: false,
      });

      await cargarMisRetos();
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo conectar con el backend",
      });
    }
  };

  const handleCompletarDia = async (retoId: number) => {
    if (!usuario?.correo) return;

    try {
      const res = await fetch(`${API_URL}/completar-dia`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          correo: usuario.correo,
          retoId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "warning",
          title: "Aviso",
          text: data.mensaje || "No se pudo completar el día",
        });
        return;
      }

      Swal.fire({
        icon: "success",
        title: data.data.completado ? "Reto completado 🏆" : "Día completado",
        text: data.data.completado
          ? `Ganaste puntos. Total actual: ${data.data.puntos_totales}`
          : `Llevas ${data.data.dias_completados} día(s) completado(s).`,
        timer: 1800,
        showConfirmButton: false,
      });

      await cargarMisRetos();
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo conectar con el backend",
      });
    }
  };

  const obtenerProgresoLocal = (retoId: number) => {
    return misRetos.find((item) => item.retoId === retoId);
  };

  if (loading || loadingAuth) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "20px",
        }}
      >
        Cargando retos...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "40px",
        minHeight: "100vh",
        background: "#f1f5f9",
      }}
    >
      <h1
        style={{
          fontSize: "35px",
          fontWeight: "bold",
          marginBottom: "10px",
          color: "#0f172a",
        }}
      >
        Retos Ambientales 🌱
      </h1>

      <p
        style={{
          color: "#64748b",
          marginBottom: "30px",
        }}
      >
        Únete a retos creados por el administrador y gana puntos por completar hábitos sostenibles.
      </p>

      {retos.length === 0 ? (
        <p>No hay retos disponibles</p>
      ) : (
        <div
          style={{
            display: "grid",
            gap: "20px",
          }}
        >
          {retos.map((reto) => {
            const progreso = obtenerProgresoLocal(reto.id);
            const unido = retosUnidosIds.has(reto.id);

            return (
              <div
                key={reto.id}
                style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "18px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 8px 20px rgba(15, 23, 42, 0.06)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "15px",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <h2
                      style={{
                        fontSize: "24px",
                        fontWeight: "bold",
                        color: "#0f172a",
                      }}
                    >
                      {reto.nombre}
                    </h2>

                    <p
                      style={{
                        marginTop: "10px",
                        color: "#555",
                        maxWidth: "850px",
                      }}
                    >
                      {reto.descripcion}
                    </p>
                  </div>

                  <span
                    style={{
                      background:
                        reto.estado === "Activo"
                          ? "#dcfce7"
                          : reto.estado === "Programado"
                          ? "#fef9c3"
                          : "#fee2e2",
                      color:
                        reto.estado === "Activo"
                          ? "#166534"
                          : reto.estado === "Programado"
                          ? "#854d0e"
                          : "#991b1b",
                      padding: "8px 12px",
                      borderRadius: "999px",
                      fontWeight: "bold",
                      fontSize: "13px",
                    }}
                  >
                    {reto.estado}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: "18px",
                    display: "flex",
                    gap: "15px",
                    flexWrap: "wrap",
                    color: "#334155",
                  }}
                >
                  <span>📌 Categoría: {reto.categoria}</span>
                  <span>🎯 Tipo: {reto.tipo}</span>
                  <span>
                    ✅ Meta: {reto.meta} {reto.unidad}
                  </span>
                  <span>🏆 Puntos: {reto.puntos}</span>
                  <span>📅 Inicio: {reto.fecha_inicio}</span>
                  <span>📅 Fin: {reto.fecha_fin}</span>
                </div>

                {unido && progreso && (
                  <div
                    style={{
                      marginTop: "18px",
                      padding: "14px",
                      background: "#f8fafc",
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <p style={{ margin: 0, color: "#334155" }}>
                      Progreso: {progreso.dias_completados} / {reto.meta}{" "}
                      {reto.unidad}
                    </p>

                    <div
                      style={{
                        marginTop: "10px",
                        height: "10px",
                        background: "#e2e8f0",
                        borderRadius: "999px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${Math.min(
                            (progreso.dias_completados / Number(reto.meta)) *
                              100,
                            100
                          )}%`,
                          background: progreso.completado
                            ? "#16a34a"
                            : "#059669",
                        }}
                      />
                    </div>
                  </div>
                )}

                <div
                  style={{
                    marginTop: "20px",
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  {!unido ? (
                    <button
                      onClick={() => handleUnirse(reto.id)}
                      style={{
                        background: "#059669",
                        color: "white",
                        border: "none",
                        padding: "12px 18px",
                        borderRadius: "12px",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      Unirme al reto
                    </button>
                  ) : progreso?.completado ? (
                    <button
                      disabled
                      style={{
                        background: "#16a34a",
                        color: "white",
                        border: "none",
                        padding: "12px 18px",
                        borderRadius: "12px",
                        fontWeight: "bold",
                        cursor: "not-allowed",
                      }}
                    >
                      Reto completado 🏆
                    </button>
                  ) : (
                    <button
                      onClick={() => handleCompletarDia(reto.id)}
                      style={{
                        background: "#0f172a",
                        color: "white",
                        border: "none",
                        padding: "12px 18px",
                        borderRadius: "12px",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      Completar día
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}