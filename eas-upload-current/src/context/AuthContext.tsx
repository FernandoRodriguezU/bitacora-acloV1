// src/context/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, db } from "../config/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

type RolUsuario = "admin" | "conductor";

interface AppUser {
  uid: string;
  email: string | null;
  rol: RolUsuario | null;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Escuchar cambios de sesión
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUser(null);
          setLoading(false);
          return;
        }

        // Leer el rol desde la colección "usuarios"
        const userDocRef = doc(db, "usuarios", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        let rol: RolUsuario | null = null;

        if (userDoc.exists()) {
          const data = userDoc.data() as { rol?: string };
          if (data.rol === "admin" || data.rol === "conductor") {
            rol = data.rol;
          }
        }

        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          rol,
        });
      } catch (error) {
  console.error("Error cargando usuario:", error);

  if (firebaseUser) {
    // Si hay usuario en sesión, pero falló leer su rol,
    // al menos guardamos su email y uid con rol null
    setUser({
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      rol: null,
    });
  } else {
    // Si no hay usuario, lo dejamos en null
    setUser(null);
  }
} finally {
  setLoading(false);
}

    });

    return unsubscribe;
  }, []);

  // Login
  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
    // onAuthStateChanged se encargará de actualizar "user"
  };

  // Logout
  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook para usar el contexto más fácil
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return ctx;
};
