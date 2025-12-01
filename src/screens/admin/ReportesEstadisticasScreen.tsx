// src/screens/admin/ReportesEstadisticasScreen.tsx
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
  "AdminReportesEstadisticas"
>;

interface BitacoraEnriquecida extends Bitacora {
  nombreConductor: string;
  vehiculoDescripcion: string;
}

const ReportesEstadisticasScreen: React.FC<Props> = ({ navigation }) => {
  const { bitacoras, loading: loadingBitacoras } = useBitacorasAdmin();
  const { conductores, loading: loadingConductores } = useConductoresAdmin();
  const { vehiculos, loading: loadingVehiculos } = useVehiculosAdmin();

  const [fechaDesde, setFechaDesde] = useState<string>("");
  const [fechaHasta, setFechaHasta] = useState<string>("");
  const [conductorSeleccionadoId, setConductorSeleccionadoId] = useState<string | null>(null);
  const [vehiculoSeleccionadoId, setVehiculoSeleccionadoId] = useState<string | null>(null);

  // Estado para mensajes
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

  const resumen = useMemo(() => {
    const totalViajes = bitacorasFiltradas.length;
    let enCurso = 0;
    let finalizados = 0;

    const conteoConductores: Record<string, number> = {};
    const conteoVehiculos: Record<string, number> = {};

    bitacorasFiltradas.forEach((b) => {
      if (b.estadoViaje === "enCurso") enCurso++;
      if (b.estadoViaje === "finalizado") finalizados++;

      conteoConductores[b.conductorId] =
        (conteoConductores[b.conductorId] ?? 0) + 1;

      conteoVehiculos[b.vehiculoId] =
        (conteoVehiculos[b.vehiculoId] ?? 0) + 1;
    });

    const topConductores = Object.entries(conteoConductores)
      .map(([conductorId, count]) => {
        const conductor = mapaConductores[conductorId];
        return {
          id: conductorId,
          nombre: conductor
            ? conductor.nombreCompleto
            : `Conductor (${conductorId})`,
          viajes: count,
        };
      })
      .sort((a, b) => b.viajes - a.viajes)
      .slice(0, 3);

    const topVehiculos = Object.entries(conteoVehiculos)
      .map(([vehiculoId, count]) => {
        const vehiculo = mapaVehiculos[vehiculoId];
        const desc = vehiculo
          ? `${vehiculo.modelo} - ${vehiculo.placa}`
          : `Vehículo (${vehiculoId})`;
        return {
          id: vehiculoId,
          descripcion: desc,
          viajes: count,
        };
      })
      .sort((a, b) => b.viajes - a.viajes)
      .slice(0, 3);

    return {
      totalViajes,
      enCurso,
      finalizados,
      topConductores,
      topVehiculos,
    };
  }, [bitacorasFiltradas, mapaConductores, mapaVehiculos]);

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
      mostrarMensaje("No hay viajes en el filtro seleccionado", "error");
      return;
    }

    try {
      const filas = bitacorasFiltradas
        .map((b) => {
          const fechaSalida = formatearFecha(b.fechaSalida);
          const fechaLlegada = b.fechaLlegada ? formatearFecha(b.fechaLlegada) : "";
          const km = b.kmFin ? `${b.kmInicio} → ${b.kmFin}` : `${b.kmInicio}`;
          const estado = b.estadoViaje === "enCurso" ? "EN CURSO" : "FINALIZADO";

          return `
            <tr>
              <td>${fechaSalida}</td>
              <td>${b.nombreConductor}</td>
              <td>${b.vehiculoDescripcion}</td>
              <td>${b.motivo}</td>
              <td>${km}</td>
              <td>${estado}</td>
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
            <h1>Reporte de viajes</h1>
            <p>${rangoTexto || "Sin rango de fechas (todos los viajes)"}</p>
            ${filtrosExtra}
            <p>
              <strong>Total de viajes:</strong> ${resumen.totalViajes}<br/>
              <strong>En curso:</strong> ${resumen.enCurso}<br/>
              <strong>Finalizados:</strong> ${resumen.finalizados}
            </p>

            <h2>Detalle</h2>
            <table>
              <thead>
                <tr>
                  <th>Fecha salida</th>
                  <th>Conductor</th>
                  <th>Vehículo</th>
                  <th>Motivo</th>
                  <th>KM</th>
                  <th>Estado</th>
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
      {/* Mensaje flotante */}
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
        <View 
          className="bg-orange-600 pt-6 pb-8 px-6 rounded-b-3xl mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Text className="text-white text-2xl font-bold">
            📊 Reportes y Estadísticas
          </Text>
          <Text className="text-orange-100 text-sm mt-2">
            Análisis de viajes y métricas
          </Text>
        </View>

        <View className="px-6">
          {/* Sección de Filtros */}
          <View 
            className="bg-white rounded-2xl p-5 mb-4"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <Text className="text-gray-800 text-lg font-bold mb-4">
              🔍 Filtros de Período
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

            {/* Filtro conductor */}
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
                      conductorSeleccionadoId === c.id ? 'bg-purple-500' : 'bg-gray-200'
                    }`}
                  >
                    <Text className={`text-sm font-semibold ${
                      conductorSeleccionadoId === c.id ? 'text-white' : 'text-gray-700'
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
                    ✕ Quitar filtro
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Filtro vehículo */}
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
                        vehiculoSeleccionadoId === v.id ? 'bg-blue-500' : 'bg-gray-200'
                      }`}
                    >
                      <Text className={`text-sm font-semibold ${
                        vehiculoSeleccionadoId === v.id ? 'text-white' : 'text-gray-700'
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
                    ✕ Quitar filtro
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Botón limpiar */}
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
                🔄 Limpiar filtros
              </Text>
            </TouchableOpacity>
          </View>

          {/* Estadísticas */}
          {cargando ? (
            <View className="py-12">
              <ActivityIndicator size="large" color="#EA580C" />
              <Text className="text-gray-500 text-center mt-4">
                Cargando estadísticas...
              </Text>
            </View>
          ) : (
            <>
              {/* Resumen general */}
              <View 
                className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 mb-4"
                style={{
                  shadowColor: '#EA580C',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                <Text className="text-white text-lg font-bold mb-4">
                  📈 Resumen del Período
                </Text>
                <View className="space-y-3">
                  <View className="flex-row items-center bg-white/20 rounded-xl p-3">
                    <Text className="text-white text-3xl mr-3">📊</Text>
                    <View className="flex-1">
                      <Text className="text-white/80 text-xs">Total de viajes</Text>
                      <Text className="text-white text-2xl font-bold">{resumen.totalViajes}</Text>
                    </View>
                  </View>
                  <View className="flex-row gap-2">
                    <View className="flex-1 bg-white/20 rounded-xl p-3">
                      <Text className="text-white/80 text-xs">En curso</Text>
                      <Text className="text-white text-xl font-bold">{resumen.enCurso}</Text>
                    </View>
                    <View className="flex-1 bg-white/20 rounded-xl p-3">
                      <Text className="text-white/80 text-xs">Finalizados</Text>
                      <Text className="text-white text-xl font-bold">{resumen.finalizados}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Top conductores */}
              <View 
                className="bg-white rounded-2xl p-5 mb-4"
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                <Text className="text-gray-800 text-lg font-bold mb-4">
                  🏆 Top Conductores
                </Text>
                {resumen.topConductores.length === 0 ? (
                  <Text className="text-gray-500 text-center py-4">
                    No hay datos disponibles
                  </Text>
                ) : (
                  resumen.topConductores.map((c, index) => (
                    <View 
                      key={c.id}
                      className="flex-row items-center mb-3 bg-gray-50 rounded-xl p-3"
                    >
                      <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
                        index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-400' : 'bg-orange-400'
                      }`}>
                        <Text className="text-white font-bold text-sm">{index + 1}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-gray-800 font-semibold">{c.nombre}</Text>
                      </View>
                      <View className="bg-purple-100 rounded-full px-3 py-1">
                        <Text className="text-purple-700 font-bold text-sm">{c.viajes} viajes</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>

              {/* Top vehículos */}
              <View 
                className="bg-white rounded-2xl p-5 mb-4"
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                <Text className="text-gray-800 text-lg font-bold mb-4">
                  🚗 Top Vehículos
                </Text>
                {resumen.topVehiculos.length === 0 ? (
                  <Text className="text-gray-500 text-center py-4">
                    No hay datos disponibles
                  </Text>
                ) : (
                  resumen.topVehiculos.map((v, index) => (
                    <View 
                      key={v.id}
                      className="flex-row items-center mb-3 bg-gray-50 rounded-xl p-3"
                    >
                      <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
                        index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-400' : 'bg-orange-400'
                      }`}>
                        <Text className="text-white font-bold text-sm">{index + 1}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-gray-800 font-semibold">{v.descripcion}</Text>
                      </View>
                      <View className="bg-blue-100 rounded-full px-3 py-1">
                        <Text className="text-blue-700 font-bold text-sm">{v.viajes} viajes</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>

              {/* Botón exportar */}
              <TouchableOpacity
                onPress={handleExportarPDF}
                disabled={bitacorasFiltradas.length === 0}
                activeOpacity={0.7}
                className={`rounded-xl py-4 px-4 mb-4 ${
                  bitacorasFiltradas.length === 0 ? 'bg-gray-300' : 'bg-green-600'
                }`}
                style={bitacorasFiltradas.length > 0 ? {
                  shadowColor: '#16A34A',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                } : {}}
              >
                <Text className={`text-base font-bold text-center ${
                  bitacorasFiltradas.length === 0 ? 'text-gray-500' : 'text-white'
                }`}>
                  📄 Exportar Reporte PDF
                </Text>
              </TouchableOpacity>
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

export default ReportesEstadisticasScreen;