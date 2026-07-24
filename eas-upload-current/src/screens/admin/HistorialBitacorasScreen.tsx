import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { db } from "../../config/firebaseConfig";
import { useBitacorasAdmin } from "../../hooks/useBitacora";
import { useConductoresAdmin } from "../../hooks/useConductores";
import { useVehiculosAdmin } from "../../hooks/useVehiculos";
import { Conductor } from "../../types/conductor";
import { Vehiculo } from "../../types/vehiculo";
import { Bitacora } from "../../types/bitacora";
import {
  AppButton,
  Card,
  EmptyState,
  InfoBox,
  ScreenHeader,
  SectionTitle,
  StatusBadge,
  TextField,
} from "../../components/ui/AppUI";
import {
  buildBitacoraIndividualPdf,
  buildHistorialBitacorasPdf,
} from "../../utils/pdfTemplates";
import { exportPdfFromHtml } from "../../utils/pdfExport";

type Props = NativeStackScreenProps<RootStackParamList, "AdminHistorialBitacoras">;

interface BitacoraEnriquecida extends Bitacora {
  nombreConductor: string;
  vehiculoDescripcion: string;
}

const Chip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    className={`mr-2 rounded-full border px-4 py-2 ${
      selected ? "border-emerald-700 bg-emerald-700" : "border-slate-200 bg-white"
    }`}
  >
    <Text className={`text-sm font-semibold ${selected ? "text-white" : "text-slate-700"}`}>
      {label}
    </Text>
  </TouchableOpacity>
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

const HistorialBitacorasScreen: React.FC<Props> = ({ navigation }) => {
  const { bitacoras, loading: loadingBitacoras } = useBitacorasAdmin();
  const { conductores, loading: loadingConductores } = useConductoresAdmin();
  const { vehiculos, loading: loadingVehiculos } = useVehiculosAdmin();
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [conductorSeleccionadoId, setConductorSeleccionadoId] = useState<string | null>(null);
  const [vehiculoSeleccionadoId, setVehiculoSeleccionadoId] = useState<string | null>(null);
  const [cerrandoBitacoraId, setCerrandoBitacoraId] = useState<string | null>(null);
  const [exportandoBitacoraId, setExportandoBitacoraId] = useState<string | null>(null);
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
    setTimeout(() => setMensaje({ visible: false, texto: "", tipo: "success" }), 3000);
  };

  const cargando = loadingBitacoras || loadingConductores || loadingVehiculos;

  const mapaConductores = useMemo(() => {
    const mapa: Record<string, Conductor> = {};
    conductores.forEach((conductor) => {
      mapa[conductor.id] = conductor;
    });
    return mapa;
  }, [conductores]);

  const mapaVehiculos = useMemo(() => {
    const mapa: Record<string, Vehiculo> = {};
    vehiculos.forEach((vehiculo) => {
      mapa[vehiculo.id] = vehiculo;
    });
    return mapa;
  }, [vehiculos]);

  const bitacorasEnriquecidas: BitacoraEnriquecida[] = useMemo(
    () =>
      bitacoras.map((bitacora) => {
        const conductor = mapaConductores[bitacora.conductorId];
        const vehiculo = mapaVehiculos[bitacora.vehiculoId];

        return {
          ...bitacora,
          nombreConductor: conductor
            ? conductor.nombreCompleto
            : `Conductor (${bitacora.conductorId})`,
          vehiculoDescripcion: vehiculo
            ? `${vehiculo.modelo} - ${vehiculo.placa}`
            : `Vehículo (${bitacora.vehiculoId})`,
        };
      }),
    [bitacoras, mapaConductores, mapaVehiculos]
  );

  const bitacorasFiltradas = useMemo(() => {
    const desdeDate = parseFechaFiltro(fechaDesde);
    const hastaDate = parseFechaFiltro(fechaHasta, true);

    return bitacorasEnriquecidas.filter((bitacora) => {
      if (!bitacora.fechaSalida || !("seconds" in bitacora.fechaSalida)) return false;
      const fechaSalidaDate = new Date(bitacora.fechaSalida.seconds * 1000);

      return (
        (desdeDate ? fechaSalidaDate >= desdeDate : true) &&
        (hastaDate ? fechaSalidaDate <= hastaDate : true) &&
        (conductorSeleccionadoId ? bitacora.conductorId === conductorSeleccionadoId : true) &&
        (vehiculoSeleccionadoId ? bitacora.vehiculoId === vehiculoSeleccionadoId : true)
      );
    });
  }, [bitacorasEnriquecidas, fechaDesde, fechaHasta, conductorSeleccionadoId, vehiculoSeleccionadoId]);

  const nombreConductorSeleccionado =
    conductorSeleccionadoId && mapaConductores[conductorSeleccionadoId]
      ? mapaConductores[conductorSeleccionadoId].nombreCompleto
      : "Todos";

  const descripcionVehiculoSeleccionado =
    vehiculoSeleccionadoId && mapaVehiculos[vehiculoSeleccionadoId]
      ? `${mapaVehiculos[vehiculoSeleccionadoId].modelo} - ${mapaVehiculos[vehiculoSeleccionadoId].placa}`
      : "Todos";

  const formatearFecha = (ts: any | null) => {
    if (!ts || !("seconds" in ts)) return "";
    return new Date(ts.seconds * 1000).toLocaleString("es-BO");
  };

  const handleExportarPDF = async () => {
    if (bitacorasFiltradas.length === 0) {
      mostrarMensaje("No hay bitácoras con los filtros actuales", "error");
      return;
    }

    try {
      const html = buildHistorialBitacorasPdf({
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

  const handleExportarBitacoraPDF = async (bitacora: BitacoraEnriquecida) => {
    try {
      setExportandoBitacoraId(bitacora.id);
      await exportPdfFromHtml(buildBitacoraIndividualPdf(bitacora));
      mostrarMensaje("PDF de bitácora generado correctamente", "success");
    } catch (error) {
      console.error("Error exportando bitácora PDF:", error);
      mostrarMensaje("No se pudo generar el PDF de la bitácora", "error");
    } finally {
      setExportandoBitacoraId(null);
    }
  };

  const limpiarFiltros = () => {
    setFechaDesde("");
    setFechaHasta("");
    setConductorSeleccionadoId(null);
    setVehiculoSeleccionadoId(null);
    mostrarMensaje("Filtros limpiados correctamente", "success");
  };

  const cerrarBitacoraPendiente = async (bitacora: BitacoraEnriquecida) => {
    const cerrar = async () => {
      try {
        setCerrandoBitacoraId(bitacora.id);

        const observacionCierre =
          "[Cierre admin]: Bitácora cerrada desde historial porque el conductor/vehículo ya figura disponible.";
        const observaciones = bitacora.observaciones?.trim()
          ? `${bitacora.observaciones.trim()}\n${observacionCierre}`
          : observacionCierre;

        await updateDoc(doc(db, "bitacoras", bitacora.id), {
          estadoViaje: "finalizado",
          fechaLlegada: bitacora.fechaLlegada ?? serverTimestamp(),
          kmFin: bitacora.kmFin ?? bitacora.kmInicio,
          observaciones,
        });

        const sincronizaciones = await Promise.allSettled([
          updateDoc(doc(db, "conductores", bitacora.conductorId), {
            tieneViajeActivo: false,
            viajeActivoId: null,
          }),
          updateDoc(doc(db, "vehiculos", bitacora.vehiculoId), {
            disponible: true,
            estado: "disponible",
            conductorId: null,
            viajeActivoId: null,
          }),
        ]);

        const falloSincronizacion = sincronizaciones.some(
          (resultado) => resultado.status === "rejected"
        );

        if (falloSincronizacion) {
          mostrarMensaje(
            "La bitácora se cerró, pero no se pudo sincronizar conductor o vehículo.",
            "error"
          );
          return;
        }

        mostrarMensaje("Bitácora cerrada correctamente", "success");
      } catch (error) {
        console.error("Error cerrando bitácora:", error);
        mostrarMensaje("No se pudo cerrar la bitácora", "error");
      } finally {
        setCerrandoBitacoraId(null);
      }
    };

    if (Platform.OS === "web") {
      await cerrar();
      return;
    }

    Alert.alert(
      "Cerrar bitácora",
      "Se marcará como finalizada y se mantendrá conductor/vehículo disponibles. ¿Deseas continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Cerrar", style: "destructive", onPress: cerrar },
      ]
    );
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
        <ScreenHeader
          title="Historial de bitácoras"
          subtitle="Consulta y exportación"
          icon="clipboard-outline"
          tone="blue"
        />

        <View className="px-6 py-6">
          <Card>
            <SectionTitle title="Filtros" subtitle="Puedes combinar fechas, conductor y vehículo." />
            <TextField
              label="Fecha desde (DD/MM/AAAA)"
              value={fechaDesde}
              onChangeText={setFechaDesde}
              placeholder="Ej: 01/11/2025"
            />
            <TextField
              label="Fecha hasta (DD/MM/AAAA)"
              value={fechaHasta}
              onChangeText={setFechaHasta}
              placeholder="Ej: 30/11/2025"
            />

            <Text className="mb-2 text-sm font-semibold text-slate-700">Conductor</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <Chip label="Todos" selected={!conductorSeleccionadoId} onPress={() => setConductorSeleccionadoId(null)} />
              {conductores.map((conductor) => (
                <Chip
                  key={conductor.id}
                  label={conductor.nombreCompleto}
                  selected={conductorSeleccionadoId === conductor.id}
                  onPress={() => setConductorSeleccionadoId(conductor.id)}
                />
              ))}
            </ScrollView>

            <Text className="mb-2 text-sm font-semibold text-slate-700">Vehículo</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <Chip label="Todos" selected={!vehiculoSeleccionadoId} onPress={() => setVehiculoSeleccionadoId(null)} />
              {vehiculos.map((vehiculo) => (
                <Chip
                  key={vehiculo.id}
                  label={`${vehiculo.modelo} - ${vehiculo.placa}`}
                  selected={vehiculoSeleccionadoId === vehiculo.id}
                  onPress={() => setVehiculoSeleccionadoId(vehiculo.id)}
                />
              ))}
            </ScrollView>

            <AppButton
              title="Limpiar filtros"
              icon="refresh-outline"
              tone="slate"
              variant="soft"
              onPress={limpiarFiltros}
            />
          </Card>

          {cargando ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#0369a1" />
              <Text className="mt-4 text-slate-500">Cargando bitácoras...</Text>
            </View>
          ) : (
            <>
              <SectionTitle title={`${bitacorasFiltradas.length} resultado(s)`} />
              {bitacorasFiltradas.length === 0 ? (
                <EmptyState title="No hay bitácoras con los filtros actuales" icon="search-outline" />
              ) : (
                bitacorasFiltradas.map((bitacora) => {
                  const estadoEnCurso = bitacora.estadoViaje === "enCurso";
                  return (
                    <Card key={bitacora.id}>
                      <View className="mb-3 flex-row items-start justify-between">
                        <View className="flex-1 pr-3">
                          <Text className="text-base font-bold text-slate-900">
                            {bitacora.nombreConductor}
                          </Text>
                          <Text className="mt-1 text-sm text-slate-500">
                            {bitacora.vehiculoDescripcion}
                          </Text>
                        </View>
                        <StatusBadge
                          label={estadoEnCurso ? "EN CURSO" : "FINALIZADO"}
                          tone={estadoEnCurso ? "amber" : "green"}
                        />
                      </View>
                      <Text className="text-sm text-slate-700">{bitacora.motivo}</Text>
                      <Text className="mt-1 text-xs text-slate-500">
                        Destino: {bitacora.destino || "No registrado"}
                      </Text>
                      <Text className="mt-3 text-xs text-slate-500">
                        Salida: {formatearFecha(bitacora.fechaSalida)}
                      </Text>
                      <Text className="mt-1 text-xs text-slate-500">
                        Kilómetros: {bitacora.kmInicio}
                        {bitacora.kmFin ? ` -> ${bitacora.kmFin}` : ""}
                      </Text>

                      <View className="mt-4 gap-3">
                        <AppButton
                          title="Exportar bitácora"
                          icon="document-text-outline"
                          tone="blue"
                          variant="soft"
                          loading={exportandoBitacoraId === bitacora.id}
                          onPress={() => handleExportarBitacoraPDF(bitacora)}
                        />
                        {estadoEnCurso && (
                          <AppButton
                            title="Cerrar bitácora"
                            icon="checkmark-done-outline"
                            tone="amber"
                            variant="soft"
                            loading={cerrandoBitacoraId === bitacora.id}
                            onPress={() => cerrarBitacoraPendiente(bitacora)}
                          />
                        )}
                      </View>
                    </Card>
                  );
                })
              )}

              {bitacorasFiltradas.length > 0 && (
                <AppButton
                  title="Exportar historial PDF"
                  icon="documents-outline"
                  tone="blue"
                  onPress={handleExportarPDF}
                />
              )}
            </>
          )}

          <AppButton
            title="Volver"
            icon="arrow-back-outline"
            tone="slate"
            variant="soft"
            onPress={() => navigation.goBack()}
            className="mt-3"
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default HistorialBitacorasScreen;
