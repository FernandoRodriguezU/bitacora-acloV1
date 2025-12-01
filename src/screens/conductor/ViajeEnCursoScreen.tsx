// src/screens/conductor/ViajeEnCursoScreen.tsx
import React from "react";
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useBitacoraById } from "../../hooks/useBitacora";

type Props = NativeStackScreenProps<RootStackParamList, "ViajeEnCurso">;

const ViajeEnCursoScreen: React.FC<Props> = ({ route, navigation }) => {
  const { conductorId, conductorNombre, viajeActivoId } = route.params;
  const { bitacora, loading } = useBitacoraById(viajeActivoId);

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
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
            Cargando información del viaje...
          </Text>
        </View>
      </View>
    );
  }

  if (!bitacora) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center px-6">
        <View 
          className="bg-white rounded-2xl p-8 items-center w-full"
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
            No se encontró la información del viaje en curso.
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
      </View>
    );
  }

  const handleFinalizarPress = () => {
    if (Platform.OS === "web") {
      navigation.navigate("FinalizarViaje", {
        bitacoraId: bitacora.id,
        conductorId,
        conductorNombre,
      });
    } else {
      Alert.alert(
        "🏁 Finalizar viaje",
        "¿Estás seguro que deseas finalizar el viaje? Esta acción registrará el kilometraje final y completará la bitácora.",
        [
          { 
            text: "Cancelar", 
            style: "cancel" 
          },
          {
            text: "Sí, finalizar",
            style: "destructive",
            onPress: () =>
              navigation.navigate("FinalizarViaje", {
                bitacoraId: bitacora.id,
                conductorId,
                conductorNombre,
              }),
          },
        ]
      );
    }
  };

  const checklistOk =
    bitacora.checklistSalida &&
    bitacora.checklistSalida.licenciaVigente &&
    bitacora.checklistSalida.herramientasAccesorios &&
    bitacora.checklistSalida.inspeccionTecnica &&
    bitacora.checklistSalida.buenEstadoVehiculo;

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View 
          className="bg-orange-600 pt-12 pb-8 px-6 rounded-b-3xl mb-6"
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
              <Text className="text-3xl">🚗</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Estado actual
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Viaje en Curso
              </Text>
            </View>
            {/* Badge de estado */}
            <View className="bg-white/20 px-3 py-1 rounded-full">
              <Text className="text-white text-xs font-bold">
                🔴 ACTIVO
              </Text>
            </View>
          </View>

          {/* Info del conductor */}
          <View className="bg-white/10 rounded-xl p-3 mt-2">
            <View className="flex-row items-center">
              <Text className="text-white/70 text-xs mr-2">👤</Text>
              <Text className="text-white text-sm font-bold">
                {conductorNombre}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* Info de la bitácora */}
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
              <Text className="text-2xl mr-2">📋</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Información de la Bitácora
              </Text>
            </View>

            <View className="space-y-3">
              <View className="flex-row pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-sm w-32">ID Bitácora:</Text>
                <Text className="text-gray-800 text-sm font-semibold flex-1">
                  {bitacora.id}
                </Text>
              </View>

              <View className="flex-row pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-sm w-32">Vehículo ID:</Text>
                <Text className="text-gray-800 text-sm font-semibold flex-1">
                  {bitacora.vehiculoId}
                </Text>
              </View>

              <View className="flex-row">
                <Text className="text-gray-500 text-sm w-32">Estado:</Text>
                <View className={`px-3 py-1 rounded-full ${
                  bitacora.estadoViaje === "enCurso" 
                    ? 'bg-orange-100' 
                    : 'bg-green-100'
                }`}>
                  <Text className={`text-xs font-bold ${
                    bitacora.estadoViaje === "enCurso" 
                      ? 'text-orange-700' 
                      : 'text-green-700'
                  }`}>
                    {bitacora.estadoViaje === "enCurso" ? "EN CURSO" : "FINALIZADO"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Datos del viaje */}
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
              <Text className="text-2xl mr-2">📍</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Datos del Viaje
              </Text>
            </View>

            <View className="space-y-3">
              <View className="pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-xs mb-1">Kilometraje inicial</Text>
                <Text className="text-gray-800 text-base font-bold">
                  {bitacora.kmInicio} km
                </Text>
              </View>

              <View className="pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-xs mb-1">Motivo</Text>
                <Text className="text-gray-800 text-sm">
                  {bitacora.motivo}
                </Text>
              </View>

              <View className="pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-xs mb-1">Observaciones</Text>
                <Text className="text-gray-800 text-sm">
                  {bitacora.observaciones || "Sin observaciones"}
                </Text>
              </View>

              <View className="pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-xs mb-1">Acompañante interno</Text>
                <Text className="text-gray-800 text-sm">
                  {bitacora.acompananteInterno || "Ninguno"}
                </Text>
              </View>

              <View>
                <Text className="text-gray-500 text-xs mb-1">Acompañante externo</Text>
                <Text className="text-gray-800 text-sm">
                  {bitacora.acompananteExterno || "Ninguno"}
                </Text>
              </View>
            </View>
          </View>

          {/* Combustible */}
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
              <Text className="text-2xl mr-2">⛽</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Combustible
              </Text>
            </View>

            <View className="space-y-3">
              <View className="flex-row justify-between pb-3 border-b border-gray-100">
                <Text className="text-gray-500 text-sm">Combustible cargado:</Text>
                <Text className="text-gray-800 text-sm font-semibold">
                  {bitacora.combustibleMonto != null ? `${bitacora.combustibleMonto}` : "-"}
                </Text>
              </View>

              <View className="flex-row justify-between">
                <Text className="text-gray-500 text-sm">Nº Factura:</Text>
                <Text className="text-gray-800 text-sm font-semibold">
                  {bitacora.combustibleFactura ?? "-"}
                </Text>
              </View>
            </View>
          </View>

          {/* Checklist */}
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
              <Text className="text-2xl mr-2">✅</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Checklist de Salida
              </Text>
            </View>

            <View className={`px-4 py-3 rounded-xl ${
              checklistOk ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <View className="flex-row items-center">
                <Text className="text-2xl mr-2">
                  {checklistOk ? '✅' : '⚠️'}
                </Text>
                <Text className={`text-sm font-bold ${
                  checklistOk ? 'text-green-800' : 'text-red-800'
                }`}>
                  {checklistOk ? 'Checklist Completo' : 'Checklist Incompleto / No registrado'}
                </Text>
              </View>
            </View>
          </View>

          {/* Botones de acción */}
          <View className="mb-6">
            {/* Editar viaje */}
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("EditarBitacora", {
                  bitacoraId: bitacora.id,
                  conductorNombre,
                })
              }
              activeOpacity={0.7}
              className="bg-blue-600 rounded-xl py-4 items-center justify-center mb-3"
              style={{
                shadowColor: '#2563EB',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <View className="flex-row items-center">
                <Text className="text-2xl mr-2">✏️</Text>
                <Text className="text-white text-base font-bold">
                  Editar Viaje
                </Text>
              </View>
            </TouchableOpacity>

            {/* Finalizar viaje */}
            <TouchableOpacity
              onPress={handleFinalizarPress}
              activeOpacity={0.7}
              className="bg-red-500 rounded-xl py-4 items-center justify-center mb-3"
              style={{
                shadowColor: '#EF4444',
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

            {/* Volver */}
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
                  Volver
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

export default ViajeEnCursoScreen;