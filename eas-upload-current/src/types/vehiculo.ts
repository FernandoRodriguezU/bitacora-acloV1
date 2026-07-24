// src/types/vehiculo.ts
export type EstadoVehiculo = "disponible" | "ocupado";

export interface Vehiculo {
  id: string;
  marca?: string;         // ✅ NUEVO (opcional por si los viejos docs no lo tienen)
  modelo: string;
  placa: string;
  isDisponible: boolean;
  estado: EstadoVehiculo;
  conductorId?: string | null;
  viajeActivoId?: string | null;
}
