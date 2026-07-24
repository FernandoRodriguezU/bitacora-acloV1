import React from "react";
import { ActivityIndicator, FlatList, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../../context/AuthContext";
import { useConductoresActivos } from "../../hooks/useConductores";
import { Conductor } from "../../types/conductor";
import { RootStackParamList } from "../../navigation/AppNavigator";
import {
  AppButton,
  Card,
  EmptyState,
  FlowSteps,
  InfoBox,
  ScreenHeader,
  SectionTitle,
  StatusBadge,
} from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "ConductorHome">;

const SeleccionConductorScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { conductores, loading } = useConductoresActivos();

  const handleSeleccionConductor = (conductor: Conductor) => {
    if (conductor.tieneViajeActivo && conductor.viajeActivoId) {
      navigation.navigate("ViajeEnCurso", {
        conductorId: conductor.id,
        conductorNombre: conductor.nombreCompleto,
        viajeActivoId: conductor.viajeActivoId,
      });
      return;
    }

    navigation.navigate("SeleccionVehiculo", {
      conductorId: conductor.id,
      conductorNombre: conductor.nombreCompleto,
    });
  };

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Selecciona tu perfil" subtitle="Flujo de conductor" icon="id-card-outline">
          <View className="rounded-xl bg-white/10 p-3">
            <Text className="text-sm font-medium text-white">{user?.email ?? "Sin correo"}</Text>
          </View>
        </ScreenHeader>

        <View className="px-6 py-6">
          <FlowSteps currentStep={1} steps={["Conductor", "Vehículo", "Salida"]} />

          <SectionTitle
            title="Conductores activos"
            subtitle="Continúa un viaje activo o inicia uno nuevo."
          />

          {loading ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#047857" />
              <Text className="mt-4 text-slate-500">Cargando conductores...</Text>
            </View>
          ) : conductores.length === 0 ? (
            <EmptyState
              title="No hay conductores activos"
              text="Comunícate con administración para habilitar perfiles."
              icon="people-outline"
            />
          ) : (
            <FlatList
              data={conductores}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => {
                const tieneViaje = item.tieneViajeActivo;

                return (
                  <TouchableOpacity
                    onPress={() => handleSeleccionConductor(item)}
                    activeOpacity={0.8}
                  >
                    <Card className="flex-row items-center">
                      <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                        <Ionicons name="person-outline" size={21} color="#047857" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-bold text-slate-900">
                          {item.nombreCompleto}
                        </Text>
                        <Text className="mt-1 text-sm text-slate-500">
                          {tieneViaje ? "Tiene un viaje en curso" : "Sin viaje activo"}
                        </Text>
                      </View>
                      <StatusBadge
                        label={tieneViaje ? "EN VIAJE" : "DISPONIBLE"}
                        tone={tieneViaje ? "amber" : "green"}
                      />
                    </Card>
                  </TouchableOpacity>
                );
              }}
            />
          )}

          <InfoBox
            title="Información"
            text="Selecciona tu perfil para continuar con un viaje pendiente o iniciar uno nuevo."
          />

          <AppButton
            title="Cerrar sesión"
            icon="log-out-outline"
            tone="red"
            variant="soft"
            onPress={logout}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default SeleccionConductorScreen;
