// src/hooks/useConductores.ts
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import { Conductor } from "../types/conductor";

// Ya EXISTENTE: solo conductores activos (para flujo conductor)
export const useConductoresActivos = () => {
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const q = query(
      collection(db, "conductores"),
      where("estado", "==", "activo")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lista = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;
          const conductor: Conductor = {
            id: docSnap.id,
            nombreCompleto: data.nombreCompleto,
            estado: data.estado ?? "activo",
            tieneViajeActivo: data.tieneViajeActivo ?? false,
            viajeActivoId: data.viajeActivoId ?? null,
          };
          return conductor;
        });

        setConductores(lista);
        setLoading(false);
      },
      (error) => {
        console.error("Error cargando conductores:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { conductores, loading };
};

// NUEVO: todos los conductores (para admin)
export const useConductoresAdmin = () => {
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const ref = collection(db, "conductores");

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        const lista = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;
          const conductor: Conductor = {
            id: docSnap.id,
            nombreCompleto: data.nombreCompleto,
            estado: data.estado ?? "activo",
            tieneViajeActivo: data.tieneViajeActivo ?? false,
            viajeActivoId: data.viajeActivoId ?? null,
          };
          return conductor;
        });

        setConductores(lista);
        setLoading(false);
      },
      (error) => {
        console.error("Error cargando conductores (admin):", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { conductores, loading };
};
