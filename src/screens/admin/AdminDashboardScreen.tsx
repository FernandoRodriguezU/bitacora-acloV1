// src/screens/admin/AdminDashboardScreen.tsx
import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "AdminHome">;

const AdminDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();

  // Opciones del menú principal
  const menuOptions = [
    {
      id: 1,
      title: "Gestión de Vehículos",
      description: "Administra la flota vehicular",
      icon: "🚗",
      color: "bg-blue-500",
      route: "AdminGestionVehiculos",
    },
    {
      id: 2,
      title: "Historial de Bitácoras",
      description: "Consulta registros anteriores",
      icon: "📋",
      color: "bg-purple-500",
      route: "AdminHistorialBitacoras",
    },
    {
      id: 3,
      title: "Reportes y Estadísticas",
      description: "Visualiza métricas y análisis",
      icon: "📊",
      color: "bg-orange-500",
      route: "AdminReportesEstadisticas",
    },
  ];

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header con gradiente verde */}
        <View 
          className="bg-green-600 pt-12 pb-8 px-6 rounded-b-3xl"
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
              <Text className="text-3xl">👤</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Bienvenido de nuevo
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Administrador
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

        {/* Contenido principal */}
        <View className="px-6 py-6">
          {/* Título de sección */}
          <Text className="text-gray-800 text-lg font-bold mb-4">
            Panel de Control
          </Text>

          {/* Grid de opciones */}
          <View className="space-y-4">
            {menuOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                onPress={() => navigation.navigate(option.route as any)}
                activeOpacity={0.7}
                className="bg-white rounded-2xl p-5 flex-row items-center"
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                {/* Icono con color de fondo */}
                <View 
                  className={`w-14 h-14 rounded-xl ${option.color} items-center justify-center mr-4`}
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.15,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Text className="text-3xl">{option.icon}</Text>
                </View>

                {/* Contenido */}
                <View className="flex-1">
                  <Text className="text-gray-800 text-base font-bold mb-1">
                    {option.title}
                  </Text>
                  <Text className="text-gray-500 text-sm">
                    {option.description}
                  </Text>
                </View>

                {/* Flecha indicadora */}
                <Text className="text-gray-400 text-xl ml-2">›</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Botón de cerrar sesión */}
          <View className="mt-8 mb-6">
            <TouchableOpacity
              onPress={logout}
              activeOpacity={0.7}
              className="bg-red-500 rounded-xl py-4 items-center justify-center"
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
          </View>

          {/* Footer info */}
          <View className="items-center py-4">
            <Text className="text-gray-400 text-xs">
              Fundación ACLO © 2025
            </Text>
            <Text className="text-gray-400 text-xs mt-1">
              Bitácora Digital v1.0
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default AdminDashboardScreen;