import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
  Dimensions,
} from "react-native";
import { useAuth } from "../../context/AuthContext";

// --- Tipos para CustomMessage ---
interface CustomMessageProps {
  message: string;
  type: "error" | "success";
  visible: boolean;
  onClose: () => void;
}

// --- Componente de Mensaje Personalizado ---
const CustomMessage = ({ message, type, visible, onClose }: CustomMessageProps) => {
  if (!visible) return null;

  const icon = type === 'error' ? '⚠️' : '✅';
  const bgColor = type === 'error' ? 'bg-red-50' : 'bg-green-50';
  const borderColor = type === 'error' ? 'border-red-400' : 'border-green-400';
  const textColor = type === 'error' ? 'text-red-800' : 'text-green-800';

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  return (
    <View 
      className={`absolute top-4 left-4 right-4 z-50 p-4 rounded-2xl flex-row items-center ${bgColor} border-l-4 ${borderColor}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
      }}
    >
      <Text className="text-2xl mr-3">{icon}</Text>
      <View className="flex-1">
        <Text className={`text-sm font-bold ${textColor}`}>
          {type === 'error' ? "Error de Acceso" : "¡Éxito!"}
        </Text>
        <Text className={`text-xs ${textColor} mt-1 opacity-90`}>{message}</Text>
      </View>
      <TouchableOpacity onPress={onClose} className="p-2 ml-2">
        <Text className="text-lg text-gray-400">✕</Text>
      </TouchableOpacity>
    </View>
  );
};

// --- Pantalla Principal (LoginScreen) ---
const LoginScreen: React.FC = () => {
  const { login, user, loading } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [message, setMessage] = useState<{ 
    text: string; 
    type: "error" | "success"; 
    visible: boolean;
  }>({
    text: '',
    type: 'error',
    visible: false,
  });

  const isBusy = loading || submitting;
  const screenHeight = Dimensions.get('window').height;
  
  const handleCloseMessage = () => {
    setMessage({ ...message, visible: false });
  };

  const handleLogin = async () => {
    handleCloseMessage();

    try {
      if (!email || !password) {
        setMessage({
          text: "Por favor, ingresa tu correo y contraseña para continuar.",
          type: "error",
          visible: true,
        });
        return;
      }

      setSubmitting(true);
      
      // Llama a la función de autenticación del contexto Firebase
      await login(email.trim(), password);
      
      setMessage({
        text: `¡Bienvenido de nuevo, ${email.split('@')[0]}! 🎉`,
        type: "success",
        visible: true,
      });
      
    } catch (error: any) {
      console.error("Error en login:", error);
      
      let errorMessage = "No se pudo iniciar sesión. Verifica tus credenciales.";
      if (error.code === 'auth/invalid-credential') {
        errorMessage = "Credenciales incorrectas. Intenta nuevamente.";
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = "Usuario no encontrado. Verifica tu correo.";
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = "Contraseña incorrecta. Intenta de nuevo.";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Demasiados intentos. Intenta más tarde.";
      }
      
      setMessage({
        text: errorMessage,
        type: "error",
        visible: true,
      });
      
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView 
        contentContainerStyle={{ 
          flexGrow: 1,
          minHeight: screenHeight,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="bg-green-700"
      >
        {/* Mensaje Flotante */}
        <CustomMessage 
          message={message.text} 
          type={message.type} 
          visible={message.visible} 
          onClose={handleCloseMessage}
        />

        {/* Contenedor Principal */}
        <View className="flex-1 justify-center items-center px-4 py-8 sm:px-6 md:px-8 lg:px-12">
          
          {/* Header con Logo */}
          <View className="items-center mb-8 md:mb-12">
            <View className="relative mb-6">
              {/* Círculo decorativo de fondo */}
              <View className="absolute -inset-2 bg-white/20 rounded-full" />
              <Image
                source={{ uri: 'https://placehold.co/120x120/10B981/ffffff?text=ACLO' }}
                className="w-20 h-20 md:w-28 md:h-28 rounded-full"
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.3,
                  shadowRadius: 12,
                }}
              />
            </View>
            
            <Text className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight text-center">
              Bitácora Digital
            </Text>
            <View className="mt-2 px-4 py-1.5 bg-white/20 rounded-full">
              <Text className="text-sm md:text-base text-green-50 font-medium">
                Sistema de Gestión Vehicular
              </Text>
            </View>
          </View>

          {/* Tarjeta de Login */}
          <View className="w-full max-w-md">
            <View 
              className="bg-white rounded-3xl p-6 md:p-8 lg:p-10"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.25,
                shadowRadius: 20,
                elevation: 15,
              }}
            >
              {/* Header del Formulario */}
              <View className="mb-6">
                <Text className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
                  Iniciar Sesión
                </Text>
                <Text className="text-sm text-gray-500 text-center mt-2">
                  Accede a tu cuenta para continuar
                </Text>
              </View>

              {/* Campo de Email */}
              <View className="mb-4">
                <Text className="text-xs font-semibold text-gray-700 mb-2 ml-1 uppercase tracking-wide">
                  Correo Electrónico
                </Text>
                <View className="relative">
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="ejemplo@aclo.org"
                    placeholderTextColor="#9CA3AF"
                    editable={!isBusy}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 md:py-4 text-gray-800 text-base bg-gray-50"
                    style={{ fontSize: 16 }}
                  />
                  <View className="absolute right-4 top-1/2" style={{ transform: [{ translateY: -12 }] }}>
                    <Text className="text-gray-400">📧</Text>
                  </View>
                </View>
              </View>

              {/* Campo de Contraseña */}
              <View className="mb-6">
                <Text className="text-xs font-semibold text-gray-700 mb-2 ml-1 uppercase tracking-wide">
                  Contraseña
                </Text>
                <View className="relative">
                  <View className="flex-row items-center w-full border-2 border-gray-200 rounded-xl bg-gray-50">
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      placeholder="Ingresa tu contraseña"
                      placeholderTextColor="#9CA3AF"
                      editable={!isBusy}
                      className="flex-1 px-4 py-3.5 md:py-4 text-gray-800 text-base"
                      style={{ fontSize: 16 }}
                    />
                    <TouchableOpacity 
                      onPress={() => setShowPassword(!showPassword)}
                      className="p-3 pr-4" 
                      disabled={isBusy}
                      activeOpacity={0.7}
                    >
                      <Text className="text-xl">
                        {showPassword ? '👁️' : '🔐'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Botón de Login */}
              <TouchableOpacity
                onPress={handleLogin}
                disabled={isBusy}
                activeOpacity={0.8}
                className={`w-full py-4 md:py-4.5 rounded-xl items-center justify-center ${
                  isBusy ? "bg-gray-300" : "bg-green-600"
                }`}
                style={{
                  shadowColor: isBusy ? '#9CA3AF' : '#059669',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                {isBusy ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator color="#fff" size="small" />
                    <Text className="text-white text-base font-semibold ml-2">
                      Verificando...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-white text-lg font-bold tracking-wide">
                    ACCEDER
                  </Text>
                )}
              </TouchableOpacity>

              {/* Link de Recuperación */}
              <TouchableOpacity 
                className="mt-5 p-2"
                activeOpacity={0.7}
                disabled={isBusy}
              >
                <Text className="text-center text-sm text-green-600 font-semibold">
                  ¿Olvidaste tu contraseña?
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View className="mt-8 items-center">
            <Text className="text-white/80 text-xs md:text-sm text-center">
              © 2025 Fundación ACLO · Todos los derechos reservados
            </Text>
          </View>

          {/* Debug Info - Sesión Activa */}
          {user && (
            <View className="mt-6 w-full max-w-md bg-green-900/90 p-4 rounded-2xl border border-green-700">
              <Text className="text-xs text-green-300 font-bold mb-2">
                🔐 SESIÓN ACTIVA (Desarrollo)
              </Text>
              <Text className="text-xs text-green-200">
                Usuario: <Text className="font-semibold">{user.email}</Text>
              </Text>
              <Text className="text-xs text-green-200 mt-1">
                Rol: <Text className="font-semibold">{user.rol || "Sin asignar"}</Text>
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;