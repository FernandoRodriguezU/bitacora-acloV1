// src/types/bitacora.ts
import { Timestamp } from "firebase/firestore";

export type EstadoViaje = "enCurso" | "finalizado";

export interface Bitacora {
  id: string;
  conductorId: string;
  vehiculoId: string;
  fechaSalida: Timestamp | null;
  fechaLlegada: Timestamp | null;
  estadoViaje: EstadoViaje;
  kmInicio: number;
  kmFin: number | null;
  destino?: string;
  motivo: string;
  actividadRealizada?: string;
  informeFinal?: string;
  observaciones: string;
  acompananteInterno: string;
  acompananteExterno: string;
  aceptaTerminos: boolean;
  combustibleMonto?: number | null;
  combustibleFactura?: string | null;
   checklistSalida?: {
    licenciaVigente?: boolean;
    herramientasAccesorios?: boolean;
    inspeccionTecnica?: boolean;
    buenEstadoVehiculo?: boolean;
  };

  
}
