// src/screens/admin/GestionVehiculosScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useVehiculosAdmin } from "../../hooks/useVehiculos";
import { Vehiculo } from "../../types/vehiculo";
import { db } from "../../config/firebaseConfig";
import { doc, updateDoc, addDoc, collection } from "firebase/firestore";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "AdminGestionVehiculos"
>;

const GestionVehiculosScreen: React.FC<Props> = ({ navigation }) => {
  const { vehiculos, loading } = useVehiculosAdmin();

  const [marca, setMarca] = useState<string>("");
  const [modelo, setModelo] = useState<string>("");
  const [placa, setPlaca] = useState<string>("");
  const [editandoVehiculo, setEditandoVehiculo] = useState<Vehiculo | null>(null);
  const [guardando, setGuardando] = useState<boolean>(false);

  const cambiarDisponibilidad = async (vehiculo: Vehiculo) => {
    if (vehiculo.viajeActivoId) {
      Alert.alert(
        "No se puede cambiar",
        "El vehículo tiene un viaje activo. Finaliza el viaje antes de cambiar su disponibilidad."
      );
      return;
    }

    try {
      const ref = doc(db, "vehiculos", vehiculo.id);
      await updateDoc(ref, {
        disponible: !vehiculo.isDisponible,
      });

      Alert.alert(
        "Actualizado",
        `El vehículo ahora está ${
          !vehiculo.isDisponible ? "DISPONIBLE" : "NO DISPONIBLE"
        }.`
      );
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
        const ref = doc(db, "vehiculos", editandoVehiculo.id);
        await updateDoc(ref, {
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

  const renderItem = ({ item }: { item: Vehiculo }) => {
    const enViaje = !!item.viajeActivoId;
    const disponible = item.isDisponible;

    return (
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
        {/* Header del vehículo */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-1">
            <Text className="text-gray-800 text-lg font-bold">
              {item.modelo}
            </Text>
            <Text className="text-gray-500 text-sm">
              📋 Placa: {item.placa}
            </Text>
          </View>
          
          {/* Badge de disponibilidad */}
          <View className={`px-3 py-1 rounded-full ${
            disponible ? 'bg-green-100' : 'bg-red-100'
          }`}>
            <Text className={`text-xs font-bold ${
              disponible ? 'text-green-700' : 'text-red-700'
            }`}>
              {disponible ? '✓ DISPONIBLE' : '✕ NO DISPONIBLE'}
            </Text>
          </View>
        </View>

        {/* Detalles */}
        <View className="border-t border-gray-200 pt-3 mb-3">
          <View className="flex-row mb-2">
            <Text className="text-gray-500 text-sm w-24">🏷️ Marca:</Text>
            <Text className="text-gray-800 text-sm font-medium flex-1">
              {item.marca}
            </Text>
          </View>
          <View className="flex-row">
            <Text className="text-gray-500 text-sm w-24">🚦 Estado:</Text>
            <Text className={`text-sm font-medium flex-1 ${
              enViaje ? 'text-orange-600' : 'text-gray-800'
            }`}>
              {enViaje ? "🔴 EN VIAJE" : "⚪ Sin viaje activo"}
            </Text>
          </View>
        </View>

        {/* Botones de acción */}
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => cambiarDisponibilidad(item)}
            activeOpacity={0.7}
            className="flex-1 bg-blue-500 rounded-xl py-3 px-4"
            style={{
              shadowColor: '#3B82F6',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text className="text-white text-sm font-bold text-center">
              🔄 Cambiar disponibilidad
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => comenzarEdicion(item)}
            activeOpacity={0.7}
            className="bg-purple-500 rounded-xl py-3 px-4"
            style={{
              shadowColor: '#9333EA',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text className="text-white text-sm font-bold text-center">
              ✏️
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View 
          className="bg-blue-600 pt-6 pb-8 px-6 rounded-b-3xl mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Text className="text-white text-2xl font-bold">
            🚗 Gestión de Vehículos
          </Text>
          <Text className="text-blue-100 text-sm mt-2">
            Administra la flota vehicular
          </Text>
        </View>

        <View className="px-6">
          {/* Formulario crear / editar */}
          <View
            className="bg-white rounded-2xl p-6 mb-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <Text className="text-gray-800 text-lg font-bold mb-4">
              {editandoVehiculo ? "✏️ Editar Vehículo" : "➕ Registrar Nuevo Vehículo"}
            </Text>

            {/* Campo Marca */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                🏷️ Marca
              </Text>
              <TextInput
                value={marca}
                onChangeText={setMarca}
                placeholder="Ej: Toyota"
                placeholderTextColor="#9CA3AF"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-800 bg-gray-50"
                style={{ fontSize: 16 }}
              />
            </View>

            {/* Campo Modelo */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                🚙 Modelo
              </Text>
              <TextInput
                value={modelo}
                onChangeText={setModelo}
                placeholder="Ej: Corolla"
                placeholderTextColor="#9CA3AF"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-800 bg-gray-50"
                style={{ fontSize: 16 }}
              />
            </View>

            {/* Campo Placa */}
            <View className="mb-6">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                📋 Placa
              </Text>
              <TextInput
                value={placa}
                onChangeText={setPlaca}
                autoCapitalize="characters"
                placeholder="Ej: 1234-ABC"
                placeholderTextColor="#9CA3AF"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-800 bg-gray-50"
                style={{ fontSize: 16 }}
              />
            </View>

            {/* Botones del formulario */}
            {guardando ? (
              <View className="py-4">
                <ActivityIndicator size="large" color="#3B82F6" />
              </View>
            ) : (
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={guardarVehiculo}
                  activeOpacity={0.7}
                  className="flex-1 bg-green-600 rounded-xl py-4"
                  style={{
                    shadowColor: '#16A34A',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Text className="text-white text-base font-bold text-center">
                    {editandoVehiculo ? "💾 Actualizar" : "➕ Guardar Vehículo"}
                  </Text>
                </TouchableOpacity>
                
                {editandoVehiculo && (
                  <TouchableOpacity
                    onPress={limpiarFormulario}
                    activeOpacity={0.7}
                    className="bg-gray-400 rounded-xl py-4 px-6"
                    style={{
                      shadowColor: '#9CA3AF',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 4,
                      elevation: 3,
                    }}
                  >
                    <Text className="text-white text-base font-bold text-center">
                      ✕ Cancelar
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          {/* Lista de vehículos */}
          <View className="mb-6">
            <Text className="text-gray-800 text-lg font-bold mb-4">
              📦 Vehículos Registrados ({vehiculos.length})
            </Text>

            {loading ? (
              <View className="py-12">
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text className="text-gray-500 text-center mt-4">
                  Cargando vehículos...
                </Text>
              </View>
            ) : vehiculos.length === 0 ? (
              <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <Text className="text-yellow-800 text-center text-base">
                  ⚠️ No hay vehículos registrados
                </Text>
              </View>
            ) : (
              <FlatList
                data={vehiculos}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                scrollEnabled={false}
              />
            )}
          </View>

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

export default GestionVehiculosScreen;