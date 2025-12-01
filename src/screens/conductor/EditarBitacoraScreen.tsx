// src/screens/conductor/EditarBitacoraScreen.tsx
import React, { useEffect, useState } from "react";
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
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";

type Props = NativeStackScreenProps<RootStackParamList, "EditarBitacora">;

const EditarBitacoraScreen: React.FC<Props> = ({ route, navigation }) => {
  const { bitacoraId, conductorNombre } = route.params;
  const { bitacora, loading } = useBitacoraById(bitacoraId);

  const [motivo, setMotivo] = useState<string>("");
  const [observaciones, setObservaciones] = useState<string>("");
  const [guardando, setGuardando] = useState<boolean>(false);

  useEffect(() => {
    if (bitacora) {
      setMotivo(bitacora.motivo);
      setObservaciones(bitacora.observaciones);
    }
  }, [bitacora]);

  const handleGuardar = async () => {
    if (!bitacora) return;

    if (!motivo.trim()) {
      Alert.alert("❌ Error", "El motivo no puede estar vacío.");
      return;
    }

    try {
      setGuardando(true);
      const ref = doc(db, "bitacoras", bitacora.id);
      await updateDoc(ref, {
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
      });

      Alert.alert(
        "✅ ¡Cambios guardados!",
        "La bitácora se ha actualizado correctamente.",
        [
          {
            text: "Continuar",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error("Error actualizando bitácora:", error);
      Alert.alert("❌ Error", "No se pudo actualizar la bitácora. Intenta nuevamente.");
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

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View 
          className="bg-blue-600 pt-12 pb-8 px-6 rounded-b-3xl mb-6"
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
              <Text className="text-3xl">✏️</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Modificar información
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Editar Bitácora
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
          {/* Formulario de edición */}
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
              <Text className="text-2xl mr-2">📝</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Información del Viaje
              </Text>
            </View>

            {/* Motivo del viaje */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Motivo del viaje *
              </Text>
              <TextInput
                value={motivo}
                onChangeText={setMotivo}
                placeholder="Ej: Reunión en oficina central"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>

            {/* Observaciones */}
            <View>
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Observaciones
              </Text>
              <TextInput
                value={observaciones}
                onChangeText={setObservaciones}
                multiline
                numberOfLines={4}
                placeholder="Notas adicionales sobre el viaje..."
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
                style={{ minHeight: 100, textAlignVertical: 'top' }}
              />
            </View>
          </View>

          {/* Info adicional */}
          <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
            <View className="flex-row">
              <Text className="text-blue-600 text-lg mr-2">ℹ️</Text>
              <View className="flex-1">
                <Text className="text-blue-800 text-sm font-semibold mb-1">
                  Nota
                </Text>
                <Text className="text-blue-700 text-xs">
                  Solo puedes editar el motivo y las observaciones del viaje. Los demás datos permanecen sin cambios.
                </Text>
              </View>
            </View>
          </View>

          {/* Botones de acción */}
          <View className="mb-6">
            {/* Guardar cambios */}
            {guardando ? (
              <View className="bg-green-600 rounded-xl py-6 items-center justify-center mb-3">
                <ActivityIndicator size="large" color="#FFFFFF" />
                <Text className="text-white text-sm font-semibold mt-3">
                  Guardando cambios...
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handleGuardar}
                activeOpacity={0.7}
                className="bg-green-600 rounded-xl py-4 items-center justify-center mb-3"
                style={{
                  shadowColor: '#16A34A',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <View className="flex-row items-center">
                  <Text className="text-2xl mr-2">💾</Text>
                  <Text className="text-white text-base font-bold">
                    Guardar Cambios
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
                <Text className="text-2xl mr-2">❌</Text>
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

export default EditarBitacoraScreen;