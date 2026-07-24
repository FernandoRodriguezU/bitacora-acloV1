// src/hooks/useBitacora.ts
import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import { Bitacora } from "../types/bitacora";

//
// 1) Leer una bitácora por ID (para ViajeEnCurso, Editar, Finalizar, etc.)
//
export const useBitacoraById = (bitacoraId: string | null) => {
  const [bitacora, setBitacora] = useState<Bitacora | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!bitacoraId) {
      setLoading(false);
      return;
    }

    const ref = doc(db, "bitacoras", bitacoraId);

    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setBitacora(null);
          setLoading(false);
          return;
        }

        const data = snap.data() as any;

        const b: Bitacora = {
          id: snap.id,
          conductorId: data.conductorId,
          vehiculoId: data.vehiculoId,
          fechaSalida: data.fechaSalida ?? null,
          fechaLlegada: data.fechaLlegada ?? null,
          estadoViaje: data.estadoViaje ?? "enCurso",
          kmInicio: data.kmInicio ?? 0,
          kmFin: data.kmFin ?? null,
          destino: data.destino ?? "",
          motivo: data.motivo ?? "",
          actividadRealizada: data.actividadRealizada ?? "",
          informeFinal: data.informeFinal ?? "",
          observaciones: data.observaciones ?? "",
          acompananteInterno: data.acompananteInterno ?? "",
          acompananteExterno: data.acompananteExterno ?? "",
          aceptaTerminos: data.aceptaTerminos ?? false,

          // ✅ NUEVOS CAMPOS
          combustibleMonto: data.combustibleMonto ?? null,
          combustibleFactura: data.combustibleFactura ?? null,
          checklistSalida: data.checklistSalida ?? undefined,
        };

        setBitacora(b);
        setLoading(false);
      },
      (error) => {
        console.error("Error leyendo bitácora:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [bitacoraId]);

  return { bitacora, loading };
};

//
// 2) Leer TODAS las bitácoras para el admin (historial, reportes, etc.)
//
export const useBitacorasAdmin = () => {
  const [bitacoras, setBitacoras] = useState<Bitacora[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const q = query(
      collection(db, "bitacoras"),
      orderBy("fechaSalida", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lista: Bitacora[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;

          return {
            id: docSnap.id,
            conductorId: data.conductorId,
            vehiculoId: data.vehiculoId,
            fechaSalida: data.fechaSalida ?? null,
            fechaLlegada: data.fechaLlegada ?? null,
            estadoViaje: data.estadoViaje ?? "enCurso",
            kmInicio: data.kmInicio ?? 0,
            kmFin: data.kmFin ?? null,
            destino: data.destino ?? "",
            motivo: data.motivo ?? "",
            actividadRealizada: data.actividadRealizada ?? "",
            informeFinal: data.informeFinal ?? "",
            observaciones: data.observaciones ?? "",
            acompananteInterno: data.acompananteInterno ?? "",
            acompananteExterno: data.acompananteExterno ?? "",
            aceptaTerminos: data.aceptaTerminos ?? false,

            // ✅ NUEVOS CAMPOS
            combustibleMonto: data.combustibleMonto ?? null,
            combustibleFactura: data.combustibleFactura ?? null,
            checklistSalida: data.checklistSalida ?? undefined,
          };
        });

        setBitacoras(lista);
        setLoading(false);
      },
      (error) => {
        console.error("Error cargando bitácoras (admin):", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { bitacoras, loading };
};
