import React, { useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useBitacorasAdmin } from "../../hooks/useBitacora";
import { useConductoresAdmin } from "../../hooks/useConductores";
import { useVehiculosAdmin } from "../../hooks/useVehiculos";
import { Conductor } from "../../types/conductor";
import { Vehiculo } from "../../types/vehiculo";
import { Bitacora } from "../../types/bitacora";
import { AppButton, Card, EmptyState, InfoBox, ScreenHeader, SectionTitle, TextField } from "../../components/ui/AppUI";
import { buildReporteEstadisticasPdf } from "../../utils/pdfTemplates";
import { exportPdfFromHtml } from "../../utils/pdfExport";

type Props = NativeStackScreenProps<RootStackParamList, "AdminReportesEstadisticas">;

interface BitacoraEnriquecida extends Bitacora {
  nombreConductor: string;
  vehiculoDescripcion: string;
}

const Chip = ({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    className={`mr-2 rounded-full border px-4 py-2 ${
      selected ? "border-emerald-700 bg-emerald-700" : "border-slate-200 bg-white"
    }`}
  >
    <Text className={`text-sm font-semibold ${selected ? "text-white" : "text-slate-700"}`}>{label}</Text>
  </TouchableOpacity>
);

const StatCard = ({ label, value }: { label: string; value: number }) => (
  <View className="flex-1 rounded-xl border border-slate-200 bg-white p-4">
    <Text className="text-xs font-semibold uppercase text-slate-400">{label}</Text>
    <Text className="mt-2 text-3xl font-bold text-slate-900">{value}</Text>
  </View>
);

const parseFechaFiltro = (value: string, endOfDay = false) => {
  const text = value.trim();
  if (!text) return null;

  const ddMmYyyy = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (ddMmYyyy) {
    const [, day, month, year] = ddMmYyyy;
    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      endOfDay ? 23 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 59 : 0
    );
  }

  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const [, year, month, day] = iso;
    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      endOfDay ? 23 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 59 : 0
    );
  }

  return null;
};

const ReportesEstadisticasScreen: React.FC<Props> = ({ navigation }) => {
  const { bitacoras, loading: loadingBitacoras } = useBitacorasAdmin();
  const { conductores, loading: loadingConductores } = useConductoresAdmin();
  const { vehiculos, loading: loadingVehiculos } = useVehiculosAdmin();
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [conductorSeleccionadoId, setConductorSeleccionadoId] = useState<string | null>(null);
  const [vehiculoSeleccionadoId, setVehiculoSeleccionadoId] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ visible: boolean; texto: string; tipo: "success" | "error" }>({
    visible: false,
    texto: "",
    tipo: "success",
  });

  const mostrarMensaje = (texto: string, tipo: "success" | "error") => {
    setMensaje({ visible: true, texto, tipo });
    setTimeout(() => setMensaje({ visible: false, texto: "", tipo: "success" }), 3000);
  };

  const cargando = loadingBitacoras || loadingConductores || loadingVehiculos;

  const mapaConductores = useMemo(() => {
    const mapa: Record<string, Conductor> = {};
    conductores.forEach((c) => (mapa[c.id] = c));
    return mapa;
  }, [conductores]);

  const mapaVehiculos = useMemo(() => {
    const mapa: Record<string, Vehiculo> = {};
    vehiculos.forEach((v) => (mapa[v.id] = v));
    return mapa;
  }, [vehiculos]);

  const bitacorasEnriquecidas: BitacoraEnriquecida[] = useMemo(
    () =>
      bitacoras.map((b) => {
        const conductor = mapaConductores[b.conductorId];
        const vehiculo = mapaVehiculos[b.vehiculoId];
        return {
          ...b,
          nombreConductor: conductor ? conductor.nombreCompleto : `Conductor (${b.conductorId})`,
          vehiculoDescripcion: vehiculo ? `${vehiculo.modelo} - ${vehiculo.placa}` : `Vehículo (${b.vehiculoId})`,
        };
      }),
    [bitacoras, mapaConductores, mapaVehiculos]
  );

  const bitacorasFiltradas = useMemo(() => {
    const desdeDate = parseFechaFiltro(fechaDesde);
    const hastaDate = parseFechaFiltro(fechaHasta, true);

    return bitacorasEnriquecidas.filter((b) => {
      if (!b.fechaSalida || !("seconds" in b.fechaSalida)) return false;
      const fechaSalidaDate = new Date(b.fechaSalida.seconds * 1000);
      return (
        (desdeDate ? fechaSalidaDate >= desdeDate : true) &&
        (hastaDate ? fechaSalidaDate <= hastaDate : true) &&
        (conductorSeleccionadoId ? b.conductorId === conductorSeleccionadoId : true) &&
        (vehiculoSeleccionadoId ? b.vehiculoId === vehiculoSeleccionadoId : true)
      );
    });
  }, [bitacorasEnriquecidas, fechaDesde, fechaHasta, conductorSeleccionadoId, vehiculoSeleccionadoId]);

  const resumen = useMemo(() => {
    const conteoConductores: Record<string, number> = {};
    const conteoVehiculos: Record<string, number> = {};
    let enCurso = 0;
    let finalizados = 0;

    bitacorasFiltradas.forEach((b) => {
      if (b.estadoViaje === "enCurso") enCurso++;
      if (b.estadoViaje === "finalizado") finalizados++;
      conteoConductores[b.conductorId] = (conteoConductores[b.conductorId] ?? 0) + 1;
      conteoVehiculos[b.vehiculoId] = (conteoVehiculos[b.vehiculoId] ?? 0) + 1;
    });

    const topConductores = Object.entries(conteoConductores)
      .map(([id, viajes]) => ({ id, nombre: mapaConductores[id]?.nombreCompleto ?? `Conductor (${id})`, viajes }))
      .sort((a, b) => b.viajes - a.viajes)
      .slice(0, 3);

    const topVehiculos = Object.entries(conteoVehiculos)
      .map(([id, viajes]) => {
        const v = mapaVehiculos[id];
        return { id, descripcion: v ? `${v.modelo} - ${v.placa}` : `Vehículo (${id})`, viajes };
      })
      .sort((a, b) => b.viajes - a.viajes)
      .slice(0, 3);

    return { totalViajes: bitacorasFiltradas.length, enCurso, finalizados, topConductores, topVehiculos };
  }, [bitacorasFiltradas, mapaConductores, mapaVehiculos]);

  const limpiarFiltros = () => {
    setFechaDesde("");
    setFechaHasta("");
    setConductorSeleccionadoId(null);
    setVehiculoSeleccionadoId(null);
    mostrarMensaje("Filtros limpiados correctamente", "success");
  };

  const nombreConductorSeleccionado =
    conductorSeleccionadoId && mapaConductores[conductorSeleccionadoId]
      ? mapaConductores[conductorSeleccionadoId].nombreCompleto
      : "Todos";

  const descripcionVehiculoSeleccionado =
    vehiculoSeleccionadoId && mapaVehiculos[vehiculoSeleccionadoId]
      ? `${mapaVehiculos[vehiculoSeleccionadoId].modelo} - ${mapaVehiculos[vehiculoSeleccionadoId].placa}`
      : "Todos";

  const handleExportarPDF = async () => {
    if (bitacorasFiltradas.length === 0) {
      mostrarMensaje("No hay viajes en el filtro seleccionado", "error");
      return;
    }

    try {
      const html = buildReporteEstadisticasPdf({
        resumen,
        bitacoras: bitacorasFiltradas,
        fechaDesde,
        fechaHasta,
        conductor: nombreConductorSeleccionado,
        vehiculo: descripcionVehiculoSeleccionado,
      });
      await exportPdfFromHtml(html);
      mostrarMensaje("PDF generado correctamente", "success");
    } catch (error) {
      console.error("Error exportando PDF:", error);
      mostrarMensaje("No se pudo generar el PDF", "error");
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      {mensaje.visible && (
        <InfoBox
          title={mensaje.tipo === "success" ? "Listo" : "Aviso"}
          text={mensaje.texto}
          tone={mensaje.tipo === "success" ? "green" : "red"}
          icon={mensaje.tipo === "success" ? "checkmark-circle-outline" : "alert-circle-outline"}
        />
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Reportes y estadísticas" subtitle="Métricas operativas" icon="bar-chart-outline" tone="amber" />

        <View className="px-6 py-6">
          <Card>
            <SectionTitle title="Filtros de período" />
            <TextField label="Fecha desde (DD/MM/AAAA)" value={fechaDesde} onChangeText={setFechaDesde} placeholder="Ej: 01/11/2025" />
            <TextField label="Fecha hasta (DD/MM/AAAA)" value={fechaHasta} onChangeText={setFechaHasta} placeholder="Ej: 30/11/2025" />

            <Text className="mb-2 text-sm font-semibold text-slate-700">Conductor</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <Chip label="Todos" selected={!conductorSeleccionadoId} onPress={() => setConductorSeleccionadoId(null)} />
              {conductores.map((c) => (
                <Chip key={c.id} label={c.nombreCompleto} selected={conductorSeleccionadoId === c.id} onPress={() => setConductorSeleccionadoId(c.id)} />
              ))}
            </ScrollView>

            <Text className="mb-2 text-sm font-semibold text-slate-700">Vehículo</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <Chip label="Todos" selected={!vehiculoSeleccionadoId} onPress={() => setVehiculoSeleccionadoId(null)} />
              {vehiculos.map((v) => (
                <Chip key={v.id} label={`${v.modelo} - ${v.placa}`} selected={vehiculoSeleccionadoId === v.id} onPress={() => setVehiculoSeleccionadoId(v.id)} />
              ))}
            </ScrollView>

            <AppButton title="Limpiar filtros" icon="refresh-outline" tone="slate" variant="soft" onPress={limpiarFiltros} />
          </Card>

          {cargando ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#b45309" />
              <Text className="mt-4 text-slate-500">Cargando estadísticas...</Text>
            </View>
          ) : (
            <>
              <View className="mb-4 flex-row gap-3">
                <StatCard label="Total" value={resumen.totalViajes} />
                <StatCard label="En curso" value={resumen.enCurso} />
                <StatCard label="Finalizados" value={resumen.finalizados} />
              </View>

              <Card>
                <SectionTitle title="Top conductores" />
                {resumen.topConductores.length === 0 ? (
                  <Text className="text-center text-slate-500">No hay datos disponibles</Text>
                ) : (
                  resumen.topConductores.map((c, index) => (
                    <View key={c.id} className="flex-row items-center justify-between border-b border-slate-100 py-3">
                      <Text className="flex-1 text-sm font-semibold text-slate-800">{index + 1}. {c.nombre}</Text>
                      <Text className="text-sm font-bold text-emerald-700">{c.viajes} viajes</Text>
                    </View>
                  ))
                )}
              </Card>

              <Card>
                <SectionTitle title="Top vehículos" />
                {resumen.topVehiculos.length === 0 ? (
                  <EmptyState title="No hay datos disponibles" icon="bar-chart-outline" />
                ) : (
                  resumen.topVehiculos.map((v, index) => (
                    <View key={v.id} className="flex-row items-center justify-between border-b border-slate-100 py-3">
                      <Text className="flex-1 text-sm font-semibold text-slate-800">{index + 1}. {v.descripcion}</Text>
                      <Text className="text-sm font-bold text-sky-700">{v.viajes} viajes</Text>
                    </View>
                  ))
                )}
              </Card>

              <AppButton
                title="Exportar reporte PDF"
                icon="document-text-outline"
                disabled={bitacorasFiltradas.length === 0}
                onPress={handleExportarPDF}
              />
            </>
          )}

          <AppButton title="Volver" icon="arrow-back-outline" tone="slate" variant="soft" onPress={() => navigation.goBack()} className="mt-3" />
        </View>
      </ScrollView>
    </View>
  );
};

export default ReportesEstadisticasScreen;
