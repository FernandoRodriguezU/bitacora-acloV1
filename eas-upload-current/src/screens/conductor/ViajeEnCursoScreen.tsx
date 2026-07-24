import React from "react";
import { ActivityIndicator, Alert, Platform, ScrollView, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useBitacoraById } from "../../hooks/useBitacora";
import {
  AppButton,
  Card,
  EmptyState,
  MetricCard,
  ScreenHeader,
  SectionTitle,
  StatusBadge,
} from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "ViajeEnCurso">;

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <View className="border-b border-slate-100 py-3">
    <Text className="mb-1 text-xs font-semibold uppercase text-slate-400">{label}</Text>
    <Text className="text-sm font-medium text-slate-800">{value}</Text>
  </View>
);

const ViajeEnCursoScreen: React.FC<Props> = ({ route, navigation }) => {
  const { conductorId, conductorNombre, viajeActivoId } = route.params;
  const { bitacora, loading } = useBitacoraById(viajeActivoId);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-100">
        <ActivityIndicator size="large" color="#047857" />
        <Text className="mt-4 text-slate-500">Cargando información del viaje...</Text>
      </View>
    );
  }

  if (!bitacora) {
    return (
      <View className="flex-1 justify-center bg-slate-100 px-6">
        <EmptyState
          title="Bitácora no encontrada"
          text="No se encontró la información del viaje en curso."
          icon="alert-circle-outline"
        />
        <AppButton
          title="Volver"
          icon="arrow-back-outline"
          tone="slate"
          variant="soft"
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  const handleFinalizarPress = () => {
    const goFinalizar = () =>
      navigation.navigate("FinalizarViaje", {
        bitacoraId: bitacora.id,
        conductorId,
        conductorNombre,
      });

    if (Platform.OS === "web") {
      goFinalizar();
      return;
    }

    Alert.alert("Finalizar viaje", "¿Estás seguro que deseas finalizar el viaje?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sí, finalizar", style: "destructive", onPress: goFinalizar },
    ]);
  };

  const checklistOk =
    bitacora.checklistSalida &&
    bitacora.checklistSalida.licenciaVigente &&
    bitacora.checklistSalida.herramientasAccesorios &&
    bitacora.checklistSalida.inspeccionTecnica &&
    bitacora.checklistSalida.buenEstadoVehiculo;

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Viaje en curso" subtitle="Estado actual" icon="navigate-outline" tone="amber">
          <View className="flex-row items-center justify-between rounded-xl bg-white/10 p-3">
            <Text className="text-sm font-semibold text-white">{conductorNombre}</Text>
            <StatusBadge label="ACTIVO" tone="amber" />
          </View>
        </ScreenHeader>

        <View className="px-6 py-6">
          <Card>
            <SectionTitle
              title="Acción principal"
              subtitle="Cuando el viaje termine, registra el kilometraje final."
            />
            <AppButton
              title="Finalizar viaje"
              icon="flag-outline"
              tone="red"
              onPress={handleFinalizarPress}
            />
            <AppButton
              title="Editar motivo u observaciones"
              icon="create-outline"
              tone="blue"
              variant="soft"
              className="mt-3"
              onPress={() =>
                navigation.navigate("EditarBitacora", {
                  bitacoraId: bitacora.id,
                  conductorNombre,
                })
              }
            />
          </Card>

          <View className="mb-4 flex-row gap-3">
            <MetricCard label="Km inicial" value={`${bitacora.kmInicio}`} tone="green" />
            <MetricCard
              label="Checklist"
              value={checklistOk ? "OK" : "Revisar"}
              tone={checklistOk ? "green" : "red"}
            />
          </View>

          <Card>
            <SectionTitle title="Resumen del viaje" />
            <Row label="Bitácora" value={bitacora.id} />
            <Row label="Vehículo ID" value={bitacora.vehiculoId} />
            <Row label="Destino" value={bitacora.destino || "No registrado"} />
            <Row label="Motivo" value={bitacora.motivo} />
            <Row label="Actividad realizada" value={bitacora.actividadRealizada || "No registrada"} />
            <Row label="Informe final" value={bitacora.informeFinal || "Pendiente hasta finalizar el viaje"} />
            <Row label="Observaciones" value={bitacora.observaciones || "Sin observaciones"} />
          </Card>

          <Card>
            <SectionTitle title="Acompañantes" />
            <Row label="Interno" value={bitacora.acompananteInterno || "Ninguno"} />
            <Row label="Externo" value={bitacora.acompananteExterno || "Ninguno"} />
          </Card>

          <Card>
            <SectionTitle title="Combustible" />
            <Row
              label="Monto de combustible"
              value={bitacora.combustibleMonto != null ? `Bs ${bitacora.combustibleMonto.toFixed(2)}` : "-"}
            />
            <Row label="Número de factura o recibo" value={bitacora.combustibleFactura ?? "-"} />
          </Card>

          <AppButton
            title="Volver"
            icon="arrow-back-outline"
            tone="slate"
            variant="soft"
            onPress={() => navigation.goBack()}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default ViajeEnCursoScreen;
