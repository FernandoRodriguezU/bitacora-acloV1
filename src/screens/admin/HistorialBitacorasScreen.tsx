// src/screens/admin/HistorialBitacorasScreen.tsx
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useBitacorasAdmin } from "../../hooks/useBitacora";
import { useConductoresAdmin } from "../../hooks/useConductores";
import { useVehiculosAdmin } from "../../hooks/useVehiculos";
import { Conductor } from "../../types/conductor";
import { Vehiculo } from "../../types/vehiculo";
import { Bitacora } from "../../types/bitacora";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "AdminHistorialBitacoras"
>;

interface BitacoraEnriquecida extends Bitacora {
  nombreConductor: string;
  vehiculoDescripcion: string;
}

const HistorialBitacorasScreen: React.FC<Props> = ({ navigation }) => {
  const { bitacoras, loading: loadingBitacoras } = useBitacorasAdmin();
  const { conductores, loading: loadingConductores } = useConductoresAdmin();
  const { vehiculos, loading: loadingVehiculos } = useVehiculosAdmin();

  const [fechaDesde, setFechaDesde] = useState<string>("");
  const [fechaHasta, setFechaHasta] = useState<string>("");
  const [conductorSeleccionadoId, setConductorSeleccionadoId] = useState<string | null>(null);
  const [vehiculoSeleccionadoId, setVehiculoSeleccionadoId] = useState<string | null>(null);

  // Estado para mensajes de éxito/error
  const [mensaje, setMensaje] = useState<{
    visible: boolean;
    texto: string;
    tipo: "success" | "error";
  }>({
    visible: false,
    texto: "",
    tipo: "success",
  });

  const mostrarMensaje = (texto: string, tipo: "success" | "error") => {
    setMensaje({ visible: true, texto, tipo });
    setTimeout(() => {
      setMensaje({ visible: false, texto: "", tipo: "success" });
    }, 3000);
  };

  const cargando = loadingBitacoras || loadingConductores || loadingVehiculos;

  const mapaConductores = useMemo(() => {
    const mapa: Record<string, Conductor> = {};
    conductores.forEach((c) => {
      mapa[c.id] = c;
    });
    return mapa;
  }, [conductores]);

  const mapaVehiculos = useMemo(() => {
    const mapa: Record<string, Vehiculo> = {};
    vehiculos.forEach((v) => {
      mapa[v.id] = v;
    });
    return mapa;
  }, [vehiculos]);

  const bitacorasEnriquecidas: BitacoraEnriquecida[] = useMemo(() => {
    return bitacoras.map((b) => {
      const conductor = mapaConductores[b.conductorId];
      const vehiculo = mapaVehiculos[b.vehiculoId];

      const nombreConductor = conductor
        ? conductor.nombreCompleto
        : `Conductor (${b.conductorId})`;

      const vehiculoDescripcion = vehiculo
        ? `${vehiculo.modelo} - ${vehiculo.placa}`
        : `Vehículo (${b.vehiculoId})`;

      return {
        ...b,
        nombreConductor,
        vehiculoDescripcion,
      };
    });
  }, [bitacoras, mapaConductores, mapaVehiculos]);

  const bitacorasFiltradas = useMemo(() => {
    let desdeDate: Date | null = null;
    let hastaDate: Date | null = null;

    if (fechaDesde.trim()) {
      desdeDate = new Date(fechaDesde.trim() + "T00:00:00");
    }
    if (fechaHasta.trim()) {
      hastaDate = new Date(fechaHasta.trim() + "T23:59:59");
    }

    return bitacorasEnriquecidas.filter((b) => {
      if (!b.fechaSalida || !("seconds" in b.fechaSalida)) {
        return false;
      }

      const fechaSalidaDate = new Date(b.fechaSalida.seconds * 1000);

      const cumpleDesde = desdeDate ? fechaSalidaDate >= desdeDate : true;
      const cumpleHasta = hastaDate ? fechaSalidaDate <= hastaDate : true;

      const coincideConductor = conductorSeleccionadoId
        ? b.conductorId === conductorSeleccionadoId
        : true;

      const coincideVehiculo = vehiculoSeleccionadoId
        ? b.vehiculoId === vehiculoSeleccionadoId
        : true;

      return cumpleDesde && cumpleHasta && coincideConductor && coincideVehiculo;
    });
  }, [
    bitacorasEnriquecidas,
    fechaDesde,
    fechaHasta,
    conductorSeleccionadoId,
    vehiculoSeleccionadoId,
  ]);

  const formatearFecha = (ts: any | null) => {
    if (!ts || !("seconds" in ts)) return "";
    const date = new Date(ts.seconds * 1000);
    return date.toLocaleString();
  };

  const nombreConductorSeleccionado =
    conductorSeleccionadoId && mapaConductores[conductorSeleccionadoId]
      ? mapaConductores[conductorSeleccionadoId].nombreCompleto
      : "Todos";

  const descripcionVehiculoSeleccionado =
    vehiculoSeleccionadoId && mapaVehiculos[vehiculoSeleccionadoId]
      ? `${mapaVehiculos[vehiculoSeleccionadoId].modelo} - ${
          mapaVehiculos[vehiculoSeleccionadoId].placa
        }`
      : "Todos";

  const handleExportarPDF = async () => {
    if (bitacorasFiltradas.length === 0) {
      mostrarMensaje("No hay bitácoras con los filtros actuales", "error");
      return;
    }

    try {
      const filas = bitacorasFiltradas
        .map((b) => {
          const fechaSalida = formatearFecha(b.fechaSalida);
          const fechaLlegada = b.fechaLlegada ? formatearFecha(b.fechaLlegada) : "";
          const km = b.kmFin ? `${b.kmInicio} → ${b.kmFin}` : `${b.kmInicio}`;
          const estado = b.estadoViaje === "enCurso" ? "EN CURSO" : "FINALIZADO";

          const combustible =
            b.combustibleMonto != null ? String(b.combustibleMonto) : "";
          const factura = b.combustibleFactura ?? "";

          const checklistOk =
            b.checklistSalida &&
            b.checklistSalida.licenciaVigente &&
            b.checklistSalida.herramientasAccesorios &&
            b.checklistSalida.inspeccionTecnica &&
            b.checklistSalida.buenEstadoVehiculo;

          const checklistTexto = checklistOk ? "Completo" : "Incompleto";

          return `
            <tr>
              <td>${fechaSalida}</td>
              <td>${fechaLlegada}</td>
              <td>${b.nombreConductor}</td>
              <td>${b.vehiculoDescripcion}</td>
              <td>${b.motivo}</td>
              <td>${km}</td>
              <td>${combustible}</td>
              <td>${factura}</td>
              <td>${estado}</td>
              <td>${checklistTexto}</td>
            </tr>
          `;
        })
        .join("");

      const rangoTexto =
        (fechaDesde ? `Desde: ${fechaDesde} ` : "") +
        (fechaHasta ? `Hasta: ${fechaHasta}` : "");

      const filtrosExtra = `
        <p>
          <strong>Conductor:</strong> ${nombreConductorSeleccionado}<br/>
          <strong>Vehículo:</strong> ${descripcionVehiculoSeleccionado}
        </p>
      `;

      const html = `
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              body { font-family: Arial, sans-serif; padding: 16px; }
              h1 { font-size: 20px; }
              h2 { font-size: 16px; margin-top: 16px; }
              table { width: 100%; border-collapse: collapse; margin-top: 12px; }
              th, td { border: 1px solid #000; font-size: 10px; padding: 4px; text-align: left; }
              th { background-color: #eee; }
            </style>
          </head>
          <body>
            <h1>Historial de bitácoras</h1>
            <p>${rangoTexto || "Sin rango de fechas (todas las bitácoras)"}</p>
            ${filtrosExtra}

            <h2>Detalle de bitácoras</h2>
            <table>
              <thead>
                <tr>
                  <th>Fecha salida</th>
                  <th>Fecha llegada</th>
                  <th>Conductor</th>
                  <th>Vehículo</th>
                  <th>Motivo</th>
                  <th>KM</th>
                  <th>Combustible</th>
                  <th>Nº factura</th>
                  <th>Estado</th>
                  <th>Checklist</th>
                </tr>
              </thead>
              <tbody>
                ${filas}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const file = await Print.printToFileAsync({ html });

      if (Platform.OS === "web") {
        // @ts-ignore
        window.open(file.uri, "_blank");
      } else {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(file.uri);
        } else {
          mostrarMensaje("El archivo se generó, pero no hay opciones de compartir disponibles", "error");
        }
      }

      mostrarMensaje("PDF generado correctamente", "success");
    } catch (error) {
      console.error("Error exportando PDF:", error);
      mostrarMensaje("No se pudo generar el PDF", "error");
    }
  };

  const handleLimpiarFiltros = () => {
    setFechaDesde("");
    setFechaHasta("");
    setConductorSeleccionadoId(null);
    setVehiculoSeleccionadoId(null);
    mostrarMensaje("Filtros limpiados correctamente", "success");
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Mensaje flotante de éxito/error */}
      {mensaje.visible && (
        <View 
          className={`absolute top-4 left-4 right-4 z-50 p-4 rounded-2xl flex-row items-center ${
            mensaje.tipo === "success" ? "bg-green-50 border-l-4 border-green-400" : "bg-red-50 border-l-4 border-red-400"
          }`}
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 10,
          }}
        >
          <Text className="text-2xl mr-3">
            {mensaje.tipo === "success" ? "✅" : "⚠️"}
          </Text>
          <View className="flex-1">
            <Text className={`text-sm font-bold ${
              mensaje.tipo === "success" ? "text-green-800" : "text-red-800"
            }`}>
              {mensaje.tipo === "success" ? "¡Éxito!" : "Error"}
            </Text>
            <Text className={`text-xs mt-1 opacity-90 ${
              mensaje.tipo === "success" ? "text-green-800" : "text-red-800"
            }`}>
              {mensaje.texto}
            </Text>
          </View>
        </View>
      )}

      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View className="bg-purple-600 pt-6 pb-8 px-6 rounded-b-3xl mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Text className="text-white text-2xl font-bold">
            📋 Historial de Bitácoras
          </Text>
          <Text className="text-purple-100 text-sm mt-2">
            Consulta y filtra registros de viajes
          </Text>
        </View>

        <View className="px-6">
          {/* Sección de Filtros */}
          <View className="bg-white rounded-2xl p-5 mb-4"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <Text className="text-gray-800 text-lg font-bold mb-4">
              🔍 Filtros de Búsqueda
            </Text>

            {/* Filtros de fecha */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                📅 Fecha desde (YYYY-MM-DD)
              </Text>
              <TextInput
                value={fechaDesde}
                onChangeText={setFechaDesde}
                placeholder="Ej: 2025-11-01"
                placeholderTextColor="#9CA3AF"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-800 bg-gray-50"
                style={{ fontSize: 16 }}
              />
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                📅 Fecha hasta (YYYY-MM-DD)
              </Text>
              <TextInput
                value={fechaHasta}
                onChangeText={setFechaHasta}
                placeholder="Ej: 2025-11-30"
                placeholderTextColor="#9CA3AF"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-800 bg-gray-50"
                style={{ fontSize: 16 }}
              />
            </View>

            {/* Filtro por conductor */}
            <View className="mb-4">
              <Text className="text-gray-800 text-base font-bold mb-2">
                👤 Filtrar por Conductor
              </Text>
              <View className="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-3">
                <Text className="text-purple-800 text-sm">
                  Seleccionado: <Text className="font-bold">{nombreConductorSeleccionado}</Text>
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-2"
              >
                {conductores.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setConductorSeleccionadoId(c.id)}
                    activeOpacity={0.7}
                    className={`mr-2 px-4 py-2 rounded-xl ${
                      conductorSeleccionadoId === c.id
                        ? 'bg-purple-500'
                        : 'bg-gray-200'
                    }`}
                  >
                    <Text className={`text-sm font-semibold ${
                      conductorSeleccionadoId === c.id
                        ? 'text-white'
                        : 'text-gray-700'
                    }`}>
                      {c.nombreCompleto}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {conductorSeleccionadoId && (
                <TouchableOpacity
                  onPress={() => setConductorSeleccionadoId(null)}
                  activeOpacity={0.7}
                  className="bg-red-100 border border-red-300 rounded-xl py-2 px-4 mt-2"
                >
                  <Text className="text-red-700 text-sm font-semibold text-center">
                    ✕ Quitar filtro de conductor
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Filtro por vehículo */}
            <View className="mb-4">
              <Text className="text-gray-800 text-base font-bold mb-2">
                🚗 Filtrar por Vehículo
              </Text>
              <View className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-3">
                <Text className="text-blue-800 text-sm">
                  Seleccionado: <Text className="font-bold">{descripcionVehiculoSeleccionado}</Text>
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-2"
              >
                {vehiculos.map((v) => {
                  const desc = `${v.modelo} - ${v.placa}`;
                  return (
                    <TouchableOpacity
                      key={v.id}
                      onPress={() => setVehiculoSeleccionadoId(v.id)}
                      activeOpacity={0.7}
                      className={`mr-2 px-4 py-2 rounded-xl ${
                        vehiculoSeleccionadoId === v.id
                          ? 'bg-blue-500'
                          : 'bg-gray-200'
                      }`}
                    >
                      <Text className={`text-sm font-semibold ${
                        vehiculoSeleccionadoId === v.id
                          ? 'text-white'
                          : 'text-gray-700'
                      }`}>
                        {desc}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              {vehiculoSeleccionadoId && (
                <TouchableOpacity
                  onPress={() => setVehiculoSeleccionadoId(null)}
                  activeOpacity={0.7}
                  className="bg-red-100 border border-red-300 rounded-xl py-2 px-4 mt-2"
                >
                  <Text className="text-red-700 text-sm font-semibold text-center">
                    ✕ Quitar filtro de vehículo
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Botón limpiar filtros */}
            <TouchableOpacity
              onPress={handleLimpiarFiltros}
              activeOpacity={0.7}
              className="bg-gray-600 rounded-xl py-3 px-4"
              style={{
                shadowColor: '#4B5563',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text className="text-white text-base font-bold text-center">
                🔄 Limpiar todos los filtros
              </Text>
            </TouchableOpacity>
          </View>

          {/* Lista de resultados */}
          {cargando ? (
            <View className="py-12">
              <ActivityIndicator size="large" color="#9333EA" />
              <Text className="text-gray-500 text-center mt-4">
                Cargando bitácoras...
              </Text>
            </View>
          ) : (
            <>
              {/* Contador de resultados */}
              <View className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                <Text className="text-green-800 text-base font-semibold text-center">
                  📊 {bitacorasFiltradas.length} bitácora(s) encontrada(s)
                </Text>
              </View>

              {bitacorasFiltradas.length === 0 ? (
                <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-4">
                  <Text className="text-yellow-800 text-center text-base">
                    ⚠️ No hay bitácoras con los filtros actuales
                  </Text>
                </View>
              ) : (
                bitacorasFiltradas.map((b) => {
                  const checklistOk =
                    b.checklistSalida &&
                    b.checklistSalida.licenciaVigente &&
                    b.checklistSalida.herramientasAccesorios &&
                    b.checklistSalida.inspeccionTecnica &&
                    b.checklistSalida.buenEstadoVehiculo;

                  const estadoEnCurso = b.estadoViaje === "enCurso";

                  return (
                    <View
                      key={b.id}
                      className="bg-white rounded-2xl p-5 mb-4"
                      style={{
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 8,
                        elevation: 4,
                      }}
                    >
                      {/* Estado Badge */}
                      <View className={`self-start px-3 py-1 rounded-full mb-3 ${
                        estadoEnCurso ? 'bg-orange-100' : 'bg-green-100'
                      }`}>
                        <Text className={`text-xs font-bold ${
                          estadoEnCurso ? 'text-orange-700' : 'text-green-700'
                        }`}>
                          {estadoEnCurso ? '🔴 EN CURSO' : '✅ FINALIZADO'}
                        </Text>
                      </View>

                      {/* Info principal */}
                      <Text className="text-gray-800 text-base font-bold mb-1">
                        👤 {b.nombreConductor}
                      </Text>
                      <Text className="text-gray-600 text-sm mb-3">
                        🚗 {b.vehiculoDescripcion}
                      </Text>

                      {/* Detalles */}
                      <View className="border-t border-gray-200 pt-3 space-y-2">
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">📅 Salida:</Text>
                          <Text className="text-gray-800 text-xs flex-1 font-medium">
                            {formatearFecha(b.fechaSalida)}
                          </Text>
                        </View>
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">📅 Llegada:</Text>
                          <Text className="text-gray-800 text-xs flex-1 font-medium">
                            {b.fechaLlegada ? formatearFecha(b.fechaLlegada) : "-"}
                          </Text>
                        </View>
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">📝 Motivo:</Text>
                          <Text className="text-gray-800 text-xs flex-1 font-medium">
                            {b.motivo}
                          </Text>
                        </View>
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">🛣️ Kilómetros:</Text>
                          <Text className="text-gray-800 text-xs flex-1 font-medium">
                            {b.kmInicio}{b.kmFin ? ` → ${b.kmFin}` : ''}
                          </Text>
                        </View>
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">⛽ Combustible:</Text>
                          <Text className="text-gray-800 text-xs flex-1 font-medium">
                            {b.combustibleMonto != null ? b.combustibleMonto : "-"}
                          </Text>
                        </View>
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">🧾 Nº Factura:</Text>
                          <Text className="text-gray-800 text-xs flex-1 font-medium">
                            {b.combustibleFactura ?? "-"}
                          </Text>
                        </View>
                        <View className="flex-row">
                          <Text className="text-gray-500 text-xs w-28">✓ Checklist:</Text>
                          <Text className={`text-xs flex-1 font-bold ${
                            checklistOk ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {checklistOk ? "Completo" : "Incompleto"}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}

              {/* Botón exportar PDF */}
              {bitacorasFiltradas.length > 0 && (
                <TouchableOpacity
                  onPress={handleExportarPDF}
                  activeOpacity={0.7}
                  className="bg-blue-600 rounded-xl py-4 px-4 mb-4"
                  style={{
                    shadowColor: '#2563EB',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Text className="text-white text-base font-bold text-center">
                    📄 Exportar / Imprimir PDF
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {/* Botón volver */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            className="bg-gray-200 rounded-xl py-4 px-4 mb-6"
          >
            <Text className="text-gray-700 text-base font-bold text-center">
              ← Volver
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default HistorialBitacorasScreen;