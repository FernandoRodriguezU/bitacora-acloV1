import React from "react";
import { ActivityIndicator, FlatList, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useVehiculosDisponibles } from "../../hooks/useVehiculos";
import { Vehiculo } from "../../types/vehiculo";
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

type Props = NativeStackScreenProps<RootStackParamList, "SeleccionVehiculo">;

const SeleccionVehiculoScreen: React.FC<Props> = ({ route, navigation }) => {
  const { conductorId, conductorNombre } = route.params;
  const { vehiculos, loading } = useVehiculosDisponibles();

  const handleSeleccionVehiculo = (vehiculo: Vehiculo) => {
    const vehiculoDescripcion = `${vehiculo.marca ?? ""} ${vehiculo.modelo} - ${vehiculo.placa}`;

    navigation.navigate("RegistroBitacora", {
      conductorId,
      conductorNombre,
      vehiculoId: vehiculo.id,
      vehiculoDescripcion,
    });
  };

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Selecciona vehículo" subtitle="Paso 2 de 3" icon="car-outline">
          <View className="rounded-xl bg-white/10 p-3">
            <Text className="text-sm text-white">
              <Text className="font-semibold">Conductor:</Text> {conductorNombre}
            </Text>
          </View>
        </ScreenHeader>

        <View className="px-6 py-6">
          <FlowSteps currentStep={2} steps={["Conductor", "Vehículo", "Salida"]} />

          <SectionTitle
            title="Vehículos disponibles"
            subtitle="Solo se muestran unidades habilitadas para iniciar viaje."
          />

          {loading ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#047857" />
              <Text className="mt-4 text-slate-500">Cargando vehículos disponibles...</Text>
            </View>
          ) : vehiculos.length === 0 ? (
            <EmptyState
              title="Sin vehículos disponibles"
              text="Contacta al administrador para revisar la flota."
              icon="car-outline"
            />
          ) : (
            <FlatList
              data={vehiculos}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSeleccionVehiculo(item)}
                  activeOpacity={0.8}
                >
                  <Card className="flex-row items-center">
                    <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-sky-50">
                      <Ionicons name="car-outline" size={22} color="#0369a1" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-bold text-slate-900">
                        {item.marca ? `${item.marca} ` : ""}
                        {item.modelo}
                      </Text>
                      <Text className="mt-1 text-sm font-semibold text-slate-600">
                        Placa {item.placa}
                      </Text>
                    </View>
                    <StatusBadge label="DISPONIBLE" tone="green" />
                  </Card>
                </TouchableOpacity>
              )}
            />
          )}

          <InfoBox
            title="Antes de continuar"
            text="Verifica que la placa corresponda al vehículo que usarás durante el viaje."
          />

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

export default SeleccionVehiculoScreen;
