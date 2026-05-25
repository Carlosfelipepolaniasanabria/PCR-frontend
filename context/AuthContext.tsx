"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

interface Usuario {
  correo: string;
  nombres: string;
  rol: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  login: (user: Usuario) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  login: () => {},
  logout: () => {},
  loading: true,
});

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [usuario, setUsuario] =
    useState<Usuario | null>(null);

  const [loading, setLoading] =
    useState(true);

  // CARGAR USUARIO
  useEffect(() => {
    try {
      const userStorage =
        localStorage.getItem("usuario");

      if (
        userStorage &&
        userStorage !== "undefined" &&
        userStorage !== "null"
      ) {
        const parsedUser =
          JSON.parse(userStorage);

        setUsuario(parsedUser);
      }
    } catch (error) {
      console.error(
        "Error leyendo usuario:",
        error
      );

      localStorage.removeItem("usuario");
    } finally {
      setLoading(false);
    }
  }, []);

  // LOGIN
  const login = (user: Usuario) => {
    try {
      localStorage.setItem(
        "usuario",
        JSON.stringify(user)
      );

      setUsuario(user);
    } catch (error) {
      console.error(
        "Error guardando usuario:",
        error
      );
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("usuario");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  return useContext(AuthContext);
};