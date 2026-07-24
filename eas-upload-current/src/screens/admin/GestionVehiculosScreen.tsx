import React, { useState } from "react";
import { ActivityIndicator, Alert, FlatList, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { db } from "../../config/firebaseConfig";
import { useVehiculosAdmin } from "../../hooks/useVehiculos";
import { Vehiculo } from "../../types/vehiculo";
import { AppButton, Card, EmptyState, ScreenHeader, SectionTitle, StatusBadge, TextField } from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "AdminGestionVehiculos">;

const GestionVehiculosScreen: React.FC<Props> = ({ navigation }) => {
  const { vehiculos, loading } = useVehiculosAdmin();
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [placa, setPlaca] = useState("");
  const [editandoVehiculo, setEditandoVehiculo] = useState<Vehiculo | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cambiarDisponibilidad = async (vehiculo: Vehiculo) => {
    if (vehiculo.viajeActivoId) {
      Alert.alert("No se puede cambiar", "El vehículo tiene un viaje activo.");
      return;
    }

    try {
      await updateDoc(doc(db, "vehiculos", vehiculo.id), {
        disponible: !vehiculo.isDisponible,
      });
      Alert.alert("Actualizado", `El vehículo ahora está ${!vehiculo.isDisponible ? "disponible" : "no disponible"}.`);
    } catch (error) {
      console.error("Error actualizando vehículo:", error);
      Alert.alert("Error", "No se pudo actualizar el vehículo.");
    }
  };

  const comenzarEdicion = (vehiculo: Vehiculo) => {
    setEditandoVehiculo(vehiculo);
    setMarca(vehiculo.marca || "");
    setModelo(vehiculo.modelo || "");
    setPlaca(vehiculo.placa || "");
  };

  const limpiarFormulario = () => {
    setEditandoVehiculo(null);
    setMarca("");
    setModelo("");
    setPlaca("");
  };

  const guardarVehiculo = async () => {
    if (!marca.trim() || !modelo.trim() || !placa.trim()) {
      Alert.alert("Campos obligatorios", "Marca, modelo y placa son obligatorios.");
      return;
    }

    try {
      setGuardando(true);

      if (editandoVehiculo) {
        await updateDoc(doc(db, "vehiculos", editandoVehiculo.id), {
          marca: marca.trim(),
          modelo: modelo.trim(),
          placa: placa.trim(),
        });
        Alert.alert("Actualizado", "El vehículo se actualizó correctamente.");
      } else {
        await addDoc(collection(db, "vehiculos"), {
          marca: marca.trim(),
          modelo: modelo.trim(),
          placa: placa.trim(),
          disponible: true,
          estado: "disponible",
          conductorId: null,
          viajeActivoId: null,
        });
        Alert.alert("Creado", "El vehículo se registró correctamente.");
      }

      limpiarFormulario();
    } catch (error) {
      console.error("Error guardando vehículo:", error);
      Alert.alert("Error", "No se pudo guardar el vehículo.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Gestión de vehículos" subtitle="Flota vehicular" icon="car-outline" tone="blue" />

        <View className="px-6 py-6">
          <Card>
            <SectionTitle
              title={editandoVehiculo ? "Editar vehículo" : "Registrar vehículo"}
              subtitle="Mantén la información simple y consistente."
            />
            <TextField label="Marca" value={marca} onChangeText={setMarca} placeholder="Ej: Toyota" />
            <TextField label="Modelo" value={modelo} onChangeText={setModelo} placeholder="Ej: Corolla" />
            <TextField label="Placa" value={placa} onChangeText={setPlaca} autoCapitalize="characters" placeholder="Ej: 1234-ABC" />

            <View className="gap-3">
              <AppButton
                title={editandoVehiculo ? "Actualizar" : "Guardar vehículo"}
                icon={editandoVehiculo ? "save-outline" : "add-outline"}
                loading={guardando}
                onPress={guardarVehiculo}
              />
              {editandoVehiculo && (
                <AppButton title="Cancelar edición" icon="close-outline" tone="slate" variant="soft" onPress={limpiarFormulario} />
              )}
            </View>
          </Card>

          <SectionTitle title={`Vehículos registrados (${vehiculos.length})`} />

          {loading ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#0369a1" />
              <Text className="mt-4 text-slate-500">Cargando vehículos...</Text>
            </View>
          ) : vehiculos.length === 0 ? (
            <EmptyState title="No hay vehículos registrados" icon="car-outline" />
          ) : (
            <FlatList
              data={vehiculos}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => {
                const enViaje = !!item.viajeActivoId;
                const disponible = item.isDisponible;

                return (
                  <Card>
                    <View className="flex-row items-start">
                      <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-sky-50">
                        <Ionicons name="car-outline" size={22} color="#0369a1" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-bold text-slate-900">
                          {item.marca} {item.modelo}
                        </Text>
                        <Text className="mt-1 text-sm font-semibold text-slate-600">Placa {item.placa}</Text>
                        <Text className="mt-1 text-sm text-slate-500">
                          {enViaje ? "Tiene viaje activo" : "Sin viaje activo"}
                        </Text>
                      </View>
                      <StatusBadge
                        label={disponible ? "DISPONIBLE" : "NO DISPONIBLE"}
                        tone={disponible ? "green" : "red"}
                      />
                    </View>

                    <View className="mt-4 flex-row gap-3">
                      <TouchableOpacity
                        onPress={() => cambiarDisponibilidad(item)}
                        activeOpacity={0.8}
                        className="flex-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-3"
                      >
                        <Text className="text-center text-sm font-semibold text-sky-800">
                          Cambiar disponibilidad
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => comenzarEdicion(item)}
                        activeOpacity={0.8}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                      >
                        <Ionicons name="create-outline" size={20} color="#475569" />
                      </TouchableOpacity>
                    </View>
                  </Card>
                );
              }}
            />
          )}

          <AppButton title="Volver" icon="arrow-back-outline" tone="slate" variant="soft" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </View>
  );
};

export default GestionVehiculosScreen;
