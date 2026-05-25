"use client";

import { useState, useEffect } from "react";
import styles from "./RegistroYLogin.module.css";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function HomeContent() {

  const { login } = useAuth();
  const router = useRouter();

  const [isActive, setIsActive] = useState(false);

  useEffect(() => {

    const cambiarAuth = (e: Event) => {
      const customEvent = e as CustomEvent<"login" | "registro">;

      if (customEvent.detail === "registro") {
        setIsActive(true);
      } else {
        setIsActive(false);
      }
    };

    window.addEventListener("cambiar-auth", cambiarAuth);

    return () => {
      window.removeEventListener("cambiar-auth", cambiarAuth);
    };

  }, []);

  const [formData, setFormData] = useState({
    correo: "",
    nombres: "",
    apellidos: "",
    celular: "",
    departamento: "",
    municipio: "",
    direccion: "",
    barrio: "",
    estrato: "",
    tipo_documento: "",
    numero_documento: "",
    contrasena: "",
    rol: "usuario",
  });

  const limpiarFormulario = () => {
    setFormData({
      correo: "",
      nombres: "",
      apellidos: "",
      celular: "",
      departamento: "",
      municipio: "",
      direccion: "",
      barrio: "",
      estrato: "",
      tipo_documento: "",
      numero_documento: "",
      contrasena: "",
      rol: "usuario",
    });
  };

  const redireccionarPorRol = (rol: string) => {
    const rolUsuario = String(rol || "")
      .trim()
      .toLowerCase();

    if (rolUsuario === "admin") {
      router.push("/dashboard/admin/principal");
      return;
    }

    if (rolUsuario === "usuario" || rolUsuario === "user") {
      router.push("/");
      return;
    }

    router.push("/");
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };

  // =========================
  // REGISTRO
  // =========================
  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {

    e.preventDefault();

    try {

      const res = await fetch(
        "http://localhost:8000/api/usuarios/registro",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await res.json();

      if (res.ok) {

        Swal.fire({
          icon: "success",
          title: "Registro exitoso 🎉",
          text: "Ahora puedes iniciar sesión",
        });

        setIsActive(false);
        limpiarFormulario();

      } else {

        Swal.fire({
          icon: "error",
          title: "Error",
          text: data.mensaje || "Error al registrar usuario",
        });

      }

    } catch (error) {

      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo conectar con el servidor",
      });

    }

  };

  // =========================
  // LOGIN
  // =========================
  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {

    e.preventDefault();

    try {

      const res = await fetch(
        "http://localhost:8000/api/usuarios/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            correo: formData.correo,
            contrasena: formData.contrasena,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {

        login(data.usuario);

        localStorage.setItem(
          "usuario",
          JSON.stringify(data.usuario)
        );

        Swal.fire({
          icon: "success",
          title: "Bienvenido 👋",
          text: `Hola ${data.usuario.nombres}`,
          timer: 1500,
          showConfirmButton: false,
        });

        limpiarFormulario();

        setTimeout(() => {
          redireccionarPorRol(data.usuario.rol);
        }, 1500);

      } else {

        Swal.fire({
          icon: "error",
          title: "Error de login",
          text: data.mensaje || "Credenciales incorrectas",
        });

      }

    } catch (error) {

      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo conectar con el servidor",
      });

    }

  };

  return (

    <div id="registro-login" className={styles.wrapper}>

      <div
        className={`${styles.container} ${
          isActive ? styles.active : ""
        }`}
      >

        {/* LOGIN */}
        <div className={`${styles.formContainer} ${styles.signIn}`}>

          <form onSubmit={handleLogin}>

            <h1>Iniciar sesión</h1>

            <input
              type="email"
              name="correo"
              placeholder="Correo"
              value={formData.correo}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="contrasena"
              placeholder="Contraseña"
              value={formData.contrasena}
              onChange={handleChange}
              required
            />

            <button type="submit">
              Ingresar
            </button>

          </form>

        </div>

        {/* REGISTRO */}
        <div className={`${styles.formContainer} ${styles.signUp}`}>

          <form onSubmit={handleRegister}>

            <h1>Crear cuenta</h1>

            <div className={styles.twoCol}>

              <input
                type="text"
                name="nombres"
                placeholder="Nombres"
                value={formData.nombres}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="apellidos"
                placeholder="Apellidos"
                value={formData.apellidos}
                onChange={handleChange}
                required
              />

              <input
                type="email"
                name="correo"
                placeholder="Correo"
                value={formData.correo}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="celular"
                placeholder="Celular"
                value={formData.celular}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="departamento"
                placeholder="Departamento"
                value={formData.departamento}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="municipio"
                placeholder="Municipio"
                value={formData.municipio}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="direccion"
                placeholder="Dirección"
                value={formData.direccion}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="barrio"
                placeholder="Barrio"
                value={formData.barrio}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="estrato"
                placeholder="Estrato"
                value={formData.estrato}
                onChange={handleChange}
                required
              />

              <select
                name="tipo_documento"
                value={formData.tipo_documento}
                onChange={handleChange}
                required
              >

                <option value="">
                  Tipo Documento
                </option>

                <option value="CC">
                  Cédula
                </option>

                <option value="TI">
                  Tarjeta de identidad
                </option>

                <option value="CE">
                  Cédula extranjería
                </option>

                <option value="PASAPORTE">
                  Pasaporte
                </option>

              </select>

              <input
                type="text"
                name="numero_documento"
                placeholder="Número documento"
                value={formData.numero_documento}
                onChange={handleChange}
                required
              />

              <input
                type="password"
                name="contrasena"
                placeholder="Contraseña"
                value={formData.contrasena}
                onChange={handleChange}
                required
              />

            </div>

            <button type="submit">
              Registrarse
            </button>

          </form>

        </div>

        {/* TOGGLE */}
        <div className={styles.toggleContainer}>

          <div className={styles.toggle}>

            <div className={`${styles.togglePanel} ${styles.toggleLeft}`}>

              <button
                onClick={() => setIsActive(false)}
                type="button"
              >
                Iniciar sesión
              </button>

            </div>

            <div className={`${styles.togglePanel} ${styles.toggleRight}`}>

              <button
                onClick={() => setIsActive(true)}
                type="button"
              >
                Registrarse
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}