import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import LoginScreen from "../screens/auth/LoginScreen";
import SeleccionConductorScreen from "../screens/conductor/SeleccionConductorScreen";
import SeleccionVehiculoScreen from "../screens/conductor/SeleccionVehiculoScreen";
import RegistroBitacoraScreen from "../screens/conductor/RegistroBitacoraScreen";
import ViajeEnCursoScreen from "../screens/conductor/ViajeEnCursoScreen";
import EditarBitacoraScreen from "../screens/conductor/EditarBitacoraScreen";
import FinalizarViajeScreen from "../screens/conductor/FinalizarViajeScreen";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import GestionVehiculosScreen from "../screens/admin/GestionVehiculosScreen";
import HistorialBitacorasScreen from "../screens/admin/HistorialBitacorasScreen";
import ReportesEstadisticasScreen from "../screens/admin/ReportesEstadisticasScreen";

export type RootStackParamList = {
  Login: undefined;
  ConductorHome: undefined;
  SeleccionVehiculo: { conductorId: string; conductorNombre: string };
  RegistroBitacora: {
    conductorId: string;
    conductorNombre: string;
    vehiculoId: string;
    vehiculoDescripcion: string;
  };
  ViajeEnCurso: { conductorId: string; conductorNombre: string; viajeActivoId: string };
  EditarBitacora: { bitacoraId: string; conductorNombre: string };
  FinalizarViaje: { bitacoraId: string; conductorId: string; conductorNombre: string };
  AdminHome: undefined;
  AdminGestionVehiculos: undefined;
  AdminHistorialBitacoras: undefined;
  AdminReportesEstadisticas: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: "#f8fafc" },
  headerTintColor: "#0f172a",
  headerTitleStyle: { fontWeight: "700" as const },
  headerShadowVisible: false,
};

const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-100">
        <ActivityIndicator color="#047857" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : user.rol === "conductor" ? (
          <>
            <Stack.Screen name="ConductorHome" component={SeleccionConductorScreen} options={{ title: "Seleccionar conductor" }} />
            <Stack.Screen name="SeleccionVehiculo" component={SeleccionVehiculoScreen} options={{ title: "Seleccionar vehículo" }} />
            <Stack.Screen name="RegistroBitacora" component={RegistroBitacoraScreen} options={{ title: "Registrar bitácora" }} />
            <Stack.Screen name="ViajeEnCurso" component={ViajeEnCursoScreen} options={{ title: "Viaje en curso" }} />
            <Stack.Screen name="EditarBitacora" component={EditarBitacoraScreen} options={{ title: "Editar bitácora" }} />
            <Stack.Screen name="FinalizarViaje" component={FinalizarViajeScreen} options={{ title: "Finalizar viaje" }} />
          </>
        ) : user.rol === "admin" ? (
          <>
            <Stack.Screen name="AdminHome" component={AdminDashboardScreen} options={{ title: "Administrador" }} />
            <Stack.Screen name="AdminGestionVehiculos" component={GestionVehiculosScreen} options={{ title: "Gestión de vehículos" }} />
            <Stack.Screen name="AdminHistorialBitacoras" component={HistorialBitacorasScreen} options={{ title: "Historial de bitácoras" }} />
            <Stack.Screen name="AdminReportesEstadisticas" component={ReportesEstadisticasScreen} options={{ title: "Reportes y estadísticas" }} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
