// src/hooks/useVehiculos.ts
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import { Vehiculo } from "../types/vehiculo";

// ✅ Solo vehículos disponibles (para conductor)
export const useVehiculosDisponibles = () => {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const q = query(
      collection(db, "vehiculos"),
      where("disponible", "==", true)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lista: Vehiculo[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;

          const vehiculo: Vehiculo = {
            id: docSnap.id,
            marca: data.marca ?? "", // 👈 NUEVO
            modelo: data.modelo ?? "",
            placa: data.placa ?? "",
            isDisponible: data.disponible === true,
            estado: data.estado === "ocupado" ? "ocupado" : "disponible",
            conductorId: data.conductorId ?? data.conductorActual ?? null,
            viajeActivoId: data.viajeActivoId ?? null,
          };

          return vehiculo;
        });

        setVehiculos(lista);
        setLoading(false);
      },
      (error) => {
        console.error("Error cargando vehículos:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { vehiculos, loading };
};

// ✅ Todos los vehículos (para admin)
export const useVehiculosAdmin = () => {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const ref = collection(db, "vehiculos");

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        const lista: Vehiculo[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;

          const vehiculo: Vehiculo = {
            id: docSnap.id,
            marca: data.marca ?? "", // 👈 NUEVO
            modelo: data.modelo ?? "",
            placa: data.placa ?? "",
            isDisponible: data.disponible === true,
            estado: data.estado === "ocupado" ? "ocupado" : "disponible",
            conductorId: data.conductorId ?? data.conductorActual ?? null,
            viajeActivoId: data.viajeActivoId ?? null,
          };

          return vehiculo;
        });

        setVehiculos(lista);
        setLoading(false);
      },
      (error) => {
        console.error("Error cargando vehículos (admin):", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { vehiculos, loading };
};
