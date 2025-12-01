// src/types/conductor.ts
export type EstadoConductor = "activo" | "inactivo";

export interface Conductor {
  id: string;
  nombreCompleto: string;
  estado: EstadoConductor;
  tieneViajeActivo: boolean;
  viajeActivoId?: string | null;
}
