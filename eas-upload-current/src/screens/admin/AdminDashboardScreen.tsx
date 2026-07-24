import React, { useMemo } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../../context/AuthContext";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useBitacorasAdmin } from "../../hooks/useBitacora";
import { useConductoresAdmin } from "../../hooks/useConductores";
import { useVehiculosAdmin } from "../../hooks/useVehiculos";
import {
  AppButton,
  Card,
  InfoBox,
  MetricCard,
  ScreenHeader,
  SectionTitle,
} from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "AdminHome">;

const AdminDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { vehiculos, loading: loadingVehiculos } = useVehiculosAdmin();
  const { conductores, loading: loadingConductores } = useConductoresAdmin();
  const { bitacoras, loading: loadingBitacoras } = useBitacorasAdmin();

  const resumen = useMemo(() => {
    const disponibles = vehiculos.filter((vehiculo) => vehiculo.isDisponible).length;
    const ocupados = vehiculos.filter(
      (vehiculo) =>
        !vehiculo.isDisponible ||
        vehiculo.estado === "ocupado" ||
        !!vehiculo.viajeActivoId
    ).length;
    const conductoresEnViaje = conductores.filter(
      (conductor) => conductor.tieneViajeActivo || !!conductor.viajeActivoId
    ).length;
    const bitacorasAbiertas = bitacoras.filter(
      (bitacora) => bitacora.estadoViaje === "enCurso"
    ).length;
    const enCurso = Math.max(ocupados, conductoresEnViaje);
    const pendientesRevision = Math.max(0, bitacorasAbiertas - enCurso);
    const finalizados = bitacoras.filter((bitacora) => bitacora.estadoViaje === "finalizado").length;

    return { disponibles, ocupados, enCurso, pendientesRevision, finalizados };
  }, [vehiculos, conductores, bitacoras]);

  const menuOptions = [
    {
      title: "Gestión de vehículos",
      description: "Registrar, editar y revisar disponibilidad.",
      icon: "car-outline" as const,
      route: "AdminGestionVehiculos",
    },
    {
      title: "Historial de bitácoras",
      description: "Consultar viajes, aplicar filtros y exportar.",
      icon: "clipboard-outline" as const,
      route: "AdminHistorialBitacoras",
    },
    {
      title: "Reportes y estadísticas",
      description: "Ver indicadores y generar reportes.",
      icon: "bar-chart-outline" as const,
      route: "AdminReportesEstadisticas",
    },
  ];

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Panel administrativo"
          subtitle="Resumen operativo"
          icon="person-circle-outline"
          tone="green"
        >
          <View className="rounded-xl bg-white/10 p-3">
            <Text className="text-sm font-medium text-white">{user?.email ?? "Sin correo"}</Text>
          </View>
        </ScreenHeader>

        <View className="px-6 py-6">
          <SectionTitle
            title="Estado de la operación"
            subtitle="Una vista rápida antes de entrar al detalle."
          />

          {loadingVehiculos || loadingConductores || loadingBitacoras ? (
            <View className="mb-5 items-center rounded-xl border border-slate-200 bg-white py-8">
              <ActivityIndicator color="#047857" />
              <Text className="mt-3 text-sm text-slate-500">Cargando resumen...</Text>
            </View>
          ) : (
            <>
              <View className="mb-3 flex-row gap-3">
                <MetricCard label="Disponibles" value={resumen.disponibles} tone="green" />
                <MetricCard label="Ocupados" value={resumen.ocupados} tone="amber" />
              </View>
              <View className="mb-6 flex-row gap-3">
                <MetricCard label="En curso" value={resumen.enCurso} tone="blue" />
                <MetricCard label="Finalizados" value={resumen.finalizados} tone="slate" />
              </View>
              {resumen.pendientesRevision > 0 && (
                <InfoBox
                  title="Bitácoras pendientes de revisión"
                  text={`${resumen.pendientesRevision} bitácora(s) figuran como en curso, pero no tienen conductor o vehículo activo asociado. Revisa el historial para cerrarlas o corregirlas.`}
                  tone="amber"
                  icon="alert-circle-outline"
                />
              )}
            </>
          )}

          <SectionTitle title="Accesos principales" subtitle="Elige una sección para continuar." />

          {menuOptions.map((option) => (
            <TouchableOpacity
              key={option.route}
              onPress={() => navigation.navigate(option.route as any)}
              activeOpacity={0.8}
            >
              <Card className="flex-row items-center">
                <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                  <Ionicons name={option.icon} size={22} color="#047857" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-slate-900">{option.title}</Text>
                  <Text className="mt-1 text-sm text-slate-500">{option.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
              </Card>
            </TouchableOpacity>
          ))}

          <AppButton
            title="Cerrar sesión"
            icon="log-out-outline"
            tone="red"
            variant="soft"
            onPress={logout}
            className="mt-3"
          />

          <Text className="mt-8 text-center text-xs text-slate-400">
            Fundación ACLO © 2025 · Bitácora Digital v1.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default AdminDashboardScreen;
