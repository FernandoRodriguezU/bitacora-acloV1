// src/screens/conductor/FinalizarViajeScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useBitacoraById } from "../../hooks/useBitacora";
import { db } from "../../config/firebaseConfig";
import {
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

type Props = NativeStackScreenProps<RootStackParamList, "FinalizarViaje">;

const FinalizarViajeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { bitacoraId, conductorId, conductorNombre } = route.params;
  const { bitacora, loading } = useBitacoraById(bitacoraId);

  const [kmFin, setKmFin] = useState<string>("");
  const [obsFinal, setObsFinal] = useState<string>("");
  const [guardando, setGuardando] = useState<boolean>(false);

  const handleFinalizar = async () => {
    if (!bitacora) return;

    if (!kmFin || isNaN(Number(kmFin))) {
      Alert.alert("❌ Error", "Ingresa un kilómetro final válido.");
      return;
    }

    const kmFinNumber = Number(kmFin);
    if (kmFinNumber < bitacora.kmInicio) {
      Alert.alert(
        "⚠️ Advertencia",
        "El kilometraje final no puede ser menor al inicial. Verifica los datos."
      );
      return;
    }

    try {
      setGuardando(true);

      const nuevaObs =
        (bitacora.observaciones || "") +
        (obsFinal.trim() ? `\n[Final]: ${obsFinal.trim()}` : "");

      // 1. Actualizar bitácora
      const bitRef = doc(db, "bitacoras", bitacora.id);
      await updateDoc(bitRef, {
        kmFin: kmFinNumber,
        fechaLlegada: serverTimestamp(),
        estadoViaje: "finalizado",
        observaciones: nuevaObs,
      });

      // 2. Actualizar conductor
      const conductorRef = doc(db, "conductores", conductorId);
      await updateDoc(conductorRef, {
        tieneViajeActivo: false,
        viajeActivoId: null,
      });

      // 3. Actualizar vehículo
      const vehiculoRef = doc(db, "vehiculos", bitacora.vehiculoId);
      await updateDoc(vehiculoRef, {
        disponible: true,
        estado: "disponible",
        conductorId: null,
        viajeActivoId: null,
      });

      Alert.alert(
        "✅ ¡Viaje finalizado!",
        "El viaje se ha completado correctamente. El vehículo ahora está disponible.",
        [
          {
            text: "Aceptar",
            onPress: () => {
              // 4. Volver al home del conductor (selección de conductor)
              navigation.reset({
                index: 0,
                routes: [{ name: "ConductorHome" }],
              });
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error finalizando viaje:", error);
      Alert.alert("❌ Error", "No se pudo finalizar el viaje. Intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  if (loading || !bitacora) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        {loading ? (
          <View 
            className="bg-white rounded-2xl p-8 items-center"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <ActivityIndicator size="large" color="#16A34A" />
            <Text className="text-gray-600 text-base mt-4">
              Cargando información...
            </Text>
          </View>
        ) : (
          <View 
            className="bg-white rounded-2xl p-8 items-center mx-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <Text className="text-6xl mb-4">❌</Text>
            <Text className="text-gray-800 text-lg font-bold mb-2 text-center">
              Bitácora no encontrada
            </Text>
            <Text className="text-gray-600 text-sm text-center mb-6">
              No se pudo cargar la información de la bitácora.
            </Text>
            
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
              className="bg-gray-500 rounded-xl py-3 px-8"
            >
              <Text className="text-white text-base font-bold">
                Volver
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  const kmRecorridos = kmFin ? Number(kmFin) - bitacora.kmInicio : 0;

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View 
          className="bg-red-600 pt-12 pb-8 px-6 rounded-b-3xl mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          {/* Título principal */}
          <View className="flex-row items-center mb-4">
            <View 
              className="w-16 h-16 rounded-full bg-white/20 items-center justify-center mr-4"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 4,
              }}
            >
              <Text className="text-3xl">🏁</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Completar viaje
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Finalizar Viaje
              </Text>
            </View>
          </View>

          {/* Info del viaje */}
          <View className="bg-white/10 rounded-xl p-3 mt-2">
            <View className="flex-row items-center mb-2">
              <Text className="text-white/70 text-xs mr-2">👤</Text>
              <Text className="text-white text-sm">
                <Text className="font-semibold">Conductor:</Text> {conductorNombre}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-white/70 text-xs mr-2">📋</Text>
              <Text className="text-white text-sm">
                <Text className="font-semibold">ID:</Text> {bitacora.id}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* Info del viaje actual */}
          <View 
            className="bg-white rounded-2xl p-5 mb-5"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-2">📊</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Información del Viaje
              </Text>
            </View>

            <View className="bg-green-50 border border-green-200 rounded-xl p-4">
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-gray-600 text-xs mb-1">
                    Kilometraje inicial
                  </Text>
                  <Text className="text-green-700 text-2xl font-bold">
                    {bitacora.kmInicio} km
                  </Text>
                </View>
                <Text className="text-gray-400 text-2xl">→</Text>
                <View>
                  <Text className="text-gray-600 text-xs mb-1">
                    Kilometraje final
                  </Text>
                  <Text className="text-orange-700 text-2xl font-bold">
                    {kmFin || "---"} km
                  </Text>
                </View>
              </View>
              
              {kmFin && kmRecorridos > 0 && (
                <View className="mt-4 pt-4 border-t border-green-300">
                  <View className="flex-row items-center justify-center">
                    <Text className="text-green-700 text-sm mr-2">
                      📍 Distancia recorrida:
                    </Text>
                    <Text className="text-green-800 text-lg font-bold">
                      {kmRecorridos} km
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Formulario de finalización */}
          <View 
            className="bg-white rounded-2xl p-5 mb-5"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View className="flex-row items-center mb-5">
              <Text className="text-2xl mr-2">✍️</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Datos Finales
              </Text>
            </View>

            {/* Kilometraje final */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Kilometraje final *
              </Text>
              <TextInput
                value={kmFin}
                onChangeText={setKmFin}
                keyboardType="numeric"
                placeholder={`Mayor a ${bitacora.kmInicio} km`}
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800 text-lg font-semibold"
              />
            </View>

            {/* Observación final */}
            <View>
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Observación final (opcional)
              </Text>
              <TextInput
                value={obsFinal}
                onChangeText={setObsFinal}
                multiline
                numberOfLines={4}
                placeholder="Notas adicionales al finalizar el viaje..."
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
                style={{ minHeight: 100, textAlignVertical: 'top' }}
              />
            </View>
          </View>

          {/* Advertencia */}
          <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-5">
            <View className="flex-row">
              <Text className="text-yellow-600 text-lg mr-2">⚠️</Text>
              <View className="flex-1">
                <Text className="text-yellow-800 text-sm font-semibold mb-1">
                  Importante
                </Text>
                <Text className="text-yellow-700 text-xs">
                  Al finalizar el viaje, el vehículo quedará disponible automáticamente y no podrás editar estos datos.
                </Text>
              </View>
            </View>
          </View>

          {/* Botones de acción */}
          <View className="mb-6">
            {/* Finalizar viaje */}
            {guardando ? (
              <View className="bg-red-600 rounded-xl py-6 items-center justify-center mb-3">
                <ActivityIndicator size="large" color="#FFFFFF" />
                <Text className="text-white text-sm font-semibold mt-3">
                  Finalizando viaje...
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handleFinalizar}
                activeOpacity={0.7}
                className="bg-red-600 rounded-xl py-4 items-center justify-center mb-3"
                style={{
                  shadowColor: '#DC2626',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <View className="flex-row items-center">
                  <Text className="text-2xl mr-2">🏁</Text>
                  <Text className="text-white text-base font-bold">
                    Finalizar Viaje
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {/* Cancelar */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
              className="bg-gray-500 rounded-xl py-4 items-center justify-center"
              style={{
                shadowColor: '#6B7280',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <View className="flex-row items-center">
                <Text className="text-2xl mr-2">←</Text>
                <Text className="text-white text-base font-bold">
                  Cancelar
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="items-center py-4 mb-6">
            <Text className="text-gray-400 text-xs">
              Fundación ACLO © 2025
            </Text>
            <Text className="text-gray-400 text-xs mt-1">
              Sistema de Bitácora Digital
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default FinalizarViajeScreen;