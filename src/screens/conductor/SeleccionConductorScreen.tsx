// src/screens/conductor/SeleccionConductorScreen.tsx
import React from "react";
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useConductoresActivos } from "../../hooks/useConductores";
import { Conductor } from "../../types/conductor";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "ConductorHome">;

const SeleccionConductorScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { conductores, loading } = useConductoresActivos();

  const handleSeleccionConductor = (conductor: Conductor) => {
    if (conductor.tieneViajeActivo && conductor.viajeActivoId) {
      // Tiene viaje activo → ir a ViajeEnCurso
      navigation.navigate("ViajeEnCurso", {
        conductorId: conductor.id,
        conductorNombre: conductor.nombreCompleto,
        viajeActivoId: conductor.viajeActivoId,
      });
    } else {
      // No tiene viaje activo → ir a seleccionar vehículo
      navigation.navigate("SeleccionVehiculo", {
        conductorId: conductor.id,
        conductorNombre: conductor.nombreCompleto,
      });
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View 
          className="bg-green-600 pt-12 pb-8 px-6 rounded-b-3xl mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          {/* Avatar y bienvenida */}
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
              <Text className="text-3xl">🚗</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Bienvenido
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Conductor
              </Text>
            </View>
          </View>

          {/* Info de usuario */}
          <View className="bg-white/10 rounded-xl p-3 mt-2">
            <View className="flex-row items-center">
              <Text className="text-white/70 text-xs mr-2">📧</Text>
              <Text className="text-white text-sm font-medium">
                {user?.email ?? "Sin correo"}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* Título de sección */}
          <Text className="text-gray-800 text-lg font-bold mb-4">
            👤 Selecciona tu Perfil
          </Text>

          {/* Lista de conductores */}
          {loading ? (
            <View className="py-12">
              <ActivityIndicator size="large" color="#16A34A" />
              <Text className="text-gray-500 text-center mt-4">
                Cargando conductores...
              </Text>
            </View>
          ) : conductores.length === 0 ? (
            <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-4">
              <Text className="text-yellow-800 text-center text-base">
                ⚠️ No hay conductores activos disponibles
              </Text>
            </View>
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
                    activeOpacity={0.7}
                    className="bg-white rounded-2xl p-5 mb-4"
                    style={{
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 8,
                      elevation: 4,
                    }}
                  >
                    {/* Header del conductor */}
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-1 flex-row items-center">
                        <View className="w-12 h-12 rounded-full bg-green-100 items-center justify-center mr-3">
                          <Text className="text-2xl">👤</Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-gray-800 text-lg font-bold">
                            {item.nombreCompleto}
                          </Text>
                          <Text className="text-gray-500 text-sm">
                            Conductor activo
                          </Text>
                        </View>
                      </View>

                      {/* Badge de estado */}
                      <View className={`px-3 py-1 rounded-full ${
                        tieneViaje ? 'bg-orange-100' : 'bg-green-100'
                      }`}>
                        <Text className={`text-xs font-bold ${
                          tieneViaje ? 'text-orange-700' : 'text-green-700'
                        }`}>
                          {tieneViaje ? '🔴 EN VIAJE' : '✅ DISPONIBLE'}
                        </Text>
                      </View>
                    </View>

                    {/* Información adicional */}
                    <View className="border-t border-gray-200 pt-3 mt-2">
                      <View className="flex-row items-center">
                        <Text className="text-gray-500 text-sm mr-2">Estado:</Text>
                        <Text className={`text-sm font-semibold ${
                          tieneViaje ? 'text-orange-600' : 'text-green-600'
                        }`}>
                          {tieneViaje ? 'Tiene viaje en curso' : 'Sin viaje activo'}
                        </Text>
                      </View>
                      
                      {/* Indicador visual de acción */}
                      <View className="flex-row items-center justify-between mt-3">
                        <Text className="text-gray-600 text-sm">
                          {tieneViaje ? '📍 Continuar viaje' : '🚀 Iniciar nuevo viaje'}
                        </Text>
                        <Text className="text-green-600 text-xl">›</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}

          {/* Info adicional */}
          <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
            <View className="flex-row">
              <Text className="text-blue-600 text-lg mr-2">ℹ️</Text>
              <View className="flex-1">
                <Text className="text-blue-800 text-sm font-semibold mb-1">
                  Información
                </Text>
                <Text className="text-blue-700 text-xs">
                  Selecciona tu perfil para continuar con un viaje en curso o iniciar uno nuevo
                </Text>
              </View>
            </View>
          </View>

          {/* Botón cerrar sesión */}
          <TouchableOpacity
            onPress={logout}
            activeOpacity={0.7}
            className="bg-red-500 rounded-xl py-4 items-center justify-center mb-6"
            style={{
              shadowColor: '#EF4444',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <View className="flex-row items-center">
              <Text className="text-2xl mr-2">🚪</Text>
              <Text className="text-white text-base font-bold">
                Cerrar Sesión
              </Text>
            </View>
          </TouchableOpacity>

          {/* Footer */}
          <View className="items-center py-4">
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

export default SeleccionConductorScreen;