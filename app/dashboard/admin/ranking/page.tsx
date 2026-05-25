"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

const API_URL = "http://localhost:8000/api/retos";

export default function CrearRetosAdminPage() {
  const { usuario, loading } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    categoria: "Agua",
    tipo: "Manual",
    meta: "1",
    unidad: "día",
    fecha_inicio: "",
    fecha_fin: "",
    puntos: "10",
  });

  const [guardando, setGuardando] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const limpiarFormulario = () => {
    setForm({
      nombre: "",
      descripcion: "",
      categoria: "Agua",
      tipo: "Manual",
      meta: "1",
      unidad: "día",
      fecha_inicio: "",
      fecha_fin: "",
      puntos: "10",
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!usuario?.correo) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se encontró el usuario logueado",
      });
      return;
    }

    if (usuario.rol !== "admin") {
      Swal.fire({
        icon: "warning",
        title: "Acceso denegado",
        text: "Solo el administrador puede crear retos",
      });
      router.push("/");
      return;
    }

    try {
      setGuardando(true);

      const res = await fetch(`${API_URL}/crear`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: form.nombre,
          descripcion: form.descripcion,
          categoria: form.categoria,
          tipo: form.tipo,
          meta: form.meta,
          unidad: form.unidad,
          fecha_inicio: form.fecha_inicio,
          fecha_fin: form.fecha_fin,
          puntos: Number(form.puntos),
          creado_por: usuario.correo,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: data.mensaje || "No se pudo crear el reto",
        });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Reto creado",
        text: "El reto se creó correctamente y ya se mostrará a los usuarios.",
        timer: 1800,
        showConfirmButton: false,
      });

      limpiarFormulario();
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo conectar con el backend",
      });
    } finally {
      setGuardando(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        Cargando...
      </div>
    );
  }

  if (!usuario) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        Debes iniciar sesión.
      </div>
    );
  }

  if (usuario.rol !== "admin") {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        No tienes permisos para entrar aquí.
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        padding: "40px",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          background: "white",
          padding: "30px",
          borderRadius: "20px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        <h1
          style={{
            fontSize: "34px",
            fontWeight: "bold",
            color: "#0f172a",
            marginBottom: "10px",
          }}
        >
          Crear retos diarios 🌱
        </h1>

        <p
          style={{
            color: "#64748b",
            marginBottom: "30px",
          }}
        >
          Desde aquí el administrador puede crear retos ambientales para que los usuarios los vean en el Ranking Ecológico.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gap: "18px" }}>
            <div>
              <label style={labelStyle}>Nombre del reto</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                required
                placeholder="Ej: Ahorra agua durante el día"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Descripción</label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                required
                placeholder="Describe qué debe hacer el usuario para cumplir el reto"
                rows={4}
                style={{
                  ...inputStyle,
                  resize: "vertical",
                }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "18px",
              }}
            >
              <div>
                <label style={labelStyle}>Categoría</label>
                <select
                  name="categoria"
                  value={form.categoria}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="Agua">Agua</option>
                  <option value="Energía">Energía</option>
                  <option value="Gas">Gas</option>
                  <option value="Reciclaje">Reciclaje</option>
                  <option value="Movilidad">Movilidad</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Tipo</label>
                <select
                  name="tipo"
                  value={form.tipo}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="Manual">Manual</option>
                  <option value="Reducción">Reducción</option>
                  <option value="Límite">Límite</option>
                  <option value="Mixto">Mixto</option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "18px",
              }}
            >
              <div>
                <label style={labelStyle}>Meta</label>
                <input
                  name="meta"
                  type="number"
                  min="1"
                  value={form.meta}
                  onChange={handleChange}
                  required
                  placeholder="Ej: 1"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Unidad</label>
                <input
                  name="unidad"
                  value={form.unidad}
                  onChange={handleChange}
                  required
                  placeholder="Ej: día"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Puntos</label>
                <input
                  name="puntos"
                  type="number"
                  min="1"
                  value={form.puntos}
                  onChange={handleChange}
                  required
                  placeholder="Ej: 10"
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "18px",
              }}
            >
              <div>
                <label style={labelStyle}>Fecha de inicio</label>
                <input
                  name="fecha_inicio"
                  type="date"
                  value={form.fecha_inicio}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Fecha de fin</label>
                <input
                  name="fecha_fin"
                  type="date"
                  value={form.fecha_fin}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={guardando}
              style={{
                marginTop: "10px",
                padding: "14px 20px",
                borderRadius: "12px",
                border: "none",
                background: guardando ? "#94a3b8" : "#059669",
                color: "white",
                fontWeight: "bold",
                cursor: guardando ? "not-allowed" : "pointer",
                fontSize: "16px",
              }}
            >
              {guardando ? "Guardando..." : "Crear reto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontWeight: "600",
  marginBottom: "8px",
  color: "#334155",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  background: "#f8fafc",
  color: "#0f172a",
  outline: "none",
};