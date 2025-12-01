// src/screens/conductor/SeleccionVehiculoScreen.tsx
import React from "react";
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useVehiculosDisponibles } from "../../hooks/useVehiculos";
import { Vehiculo } from "../../types/vehiculo";

type Props = NativeStackScreenProps<RootStackParamList, "SeleccionVehiculo">;

const SeleccionVehiculoScreen: React.FC<Props> = ({ route, navigation }) => {
  const { conductorId, conductorNombre } = route.params;
  const { vehiculos, loading } = useVehiculosDisponibles();

  const handleSeleccionVehiculo = (vehiculo: Vehiculo) => {
    // 👇 Descripción más completa para mostrar en RegistroBitacora
    const vehiculoDescripcion = `${vehiculo.marca ?? ""} ${vehiculo.modelo} - ${vehiculo.placa}`;

    navigation.navigate("RegistroBitacora", {
      conductorId,
      conductorNombre,
      vehiculoId: vehiculo.id,
      vehiculoDescripcion,
    });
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
              <Text className="text-3xl">🚙</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Paso 2 de 3
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Selecciona Vehículo
              </Text>
            </View>
          </View>

          {/* Info del conductor seleccionado */}
          <View className="bg-white/10 rounded-xl p-3 mt-2">
            <View className="flex-row items-center">
              <Text className="text-white/70 text-xs mr-2">👤 Conductor:</Text>
              <Text className="text-white text-sm font-bold">
                {conductorNombre}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* Título de sección */}
          <Text className="text-gray-800 text-lg font-bold mb-4">
            🚗 Vehículos Disponibles
          </Text>

          {/* Lista de vehículos */}
          {loading ? (
            <View className="py-12">
              <ActivityIndicator size="large" color="#16A34A" />
              <Text className="text-gray-500 text-center mt-4">
                Cargando vehículos disponibles...
              </Text>
            </View>
          ) : vehiculos.length === 0 ? (
            <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-4">
              <Text className="text-yellow-800 text-center text-lg font-semibold mb-2">
                ⚠️ Sin vehículos disponibles
              </Text>
              <Text className="text-yellow-700 text-center text-sm">
                No hay vehículos disponibles en este momento. Por favor, contacta al administrador.
              </Text>
            </View>
          ) : (
            <FlatList
              data={vehiculos}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => {
                const esDisponible = item.estado === 'disponible';
                
                return (
                  <TouchableOpacity
                    onPress={() => handleSeleccionVehiculo(item)}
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
                    {/* Header del vehículo */}
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-1 flex-row items-center">
                        <View className="w-14 h-14 rounded-full bg-blue-100 items-center justify-center mr-3">
                          <Text className="text-3xl">🚗</Text>
                        </View>
                        <View className="flex-1">
                          {/* 👇 Aquí mostramos también la marca */}
                          <Text className="text-gray-800 text-lg font-bold">
                            {item.marca ? `${item.marca} ` : ""}{item.modelo}
                          </Text>
                          <View className="flex-row items-center mt-1">
                            <Text className="text-gray-500 text-xs mr-2">📋</Text>
                            <Text className="text-gray-600 text-sm font-semibold">
                              {item.placa}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Badge de estado */}
                      <View className={`px-3 py-1 rounded-full ${
                        esDisponible ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <Text className={`text-xs font-bold ${
                          esDisponible ? 'text-green-700' : 'text-gray-700'
                        }`}>
                          {esDisponible ? '✅ DISPONIBLE' : '🔒 OCUPADO'}
                        </Text>
                      </View>
                    </View>

                    {/* Información adicional */}
                    <View className="border-t border-gray-200 pt-3 mt-2">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                          <Text className="text-gray-500 text-sm mr-2">Estado:</Text>
                          <Text className={`text-sm font-semibold ${
                            esDisponible ? 'text-green-600' : 'text-gray-600'
                          }`}>
                            {esDisponible ? 'Disponible' : 'Ocupado'}
                          </Text>
                        </View>
                        
                        {/* Indicador visual de acción */}
                        <View className="flex-row items-center">
                          <Text className="text-green-600 text-sm font-semibold mr-1">
                            Seleccionar
                          </Text>
                          <Text className="text-green-600 text-xl">›</Text>
                        </View>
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
                  Selecciona el vehículo con el que realizarás el viaje. Solo se muestran vehículos disponibles.
                </Text>
              </View>
            </View>
          </View>

          {/* Botón volver */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            className="bg-gray-500 rounded-xl py-4 items-center justify-center mb-6"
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
                Volver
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

export default SeleccionVehiculoScreen;