import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { AppButton, Card, InfoBox, TextField } from "../../components/ui/AppUI";

interface CustomMessageProps {
  message: string;
  type: "error" | "success";
  visible: boolean;
  onClose: () => void;
}

const CustomMessage = ({ message, type, visible, onClose }: CustomMessageProps) => {
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  if (!visible) return null;

  const isError = type === "error";

  return (
    <View
      className={`absolute left-4 right-4 top-4 z-50 flex-row rounded-xl border p-4 ${
        isError ? "border-red-200 bg-red-50" : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <Ionicons
        name={isError ? "alert-circle-outline" : "checkmark-circle-outline"}
        size={22}
        color={isError ? "#b91c1c" : "#047857"}
        style={{ marginRight: 10 }}
      />
      <View className="flex-1">
        <Text className={`text-sm font-bold ${isError ? "text-red-800" : "text-emerald-800"}`}>
          {isError ? "No se pudo ingresar" : "Acceso correcto"}
        </Text>
        <Text className={`mt-1 text-xs ${isError ? "text-red-700" : "text-emerald-700"}`}>
          {message}
        </Text>
      </View>
      <TouchableOpacity onPress={onClose} className="pl-3">
        <Ionicons name="close" size={20} color="#64748b" />
      </TouchableOpacity>
    </View>
  );
};

const LoginScreen: React.FC = () => {
  const { login, user, loading } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 380;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "error" | "success";
    visible: boolean;
  }>({
    text: "",
    type: "error",
    visible: false,
  });

  const isBusy = loading || submitting;

  const handleCloseMessage = () => {
    setMessage((current) => ({ ...current, visible: false }));
  };

  const handleLogin = async () => {
    handleCloseMessage();

    try {
      if (!email || !password) {
        setMessage({
          text: "Ingresa tu correo y contraseña para continuar.",
          type: "error",
          visible: true,
        });
        return;
      }

      setSubmitting(true);
      await login(email.trim(), password);

      setMessage({
        text: `Bienvenido de nuevo, ${email.split("@")[0]}.`,
        type: "success",
        visible: true,
      });
    } catch (error: any) {
      console.error("Error en login:", error);

      let errorMessage = "No se pudo iniciar sesión. Verifica tus credenciales.";
      if (error.code === "auth/invalid-credential") {
        errorMessage = "Credenciales incorrectas. Intenta nuevamente.";
      } else if (error.code === "auth/user-not-found") {
        errorMessage = "Usuario no encontrado. Verifica tu correo.";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Contraseña incorrecta. Intenta de nuevo.";
      } else if (error.code === "auth/too-many-requests") {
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
      className="flex-1 bg-slate-100"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <CustomMessage
          message={message.text}
          type={message.type}
          visible={message.visible}
          onClose={handleCloseMessage}
        />

        <View className="flex-1 justify-center px-6 py-6">
          <View className="mx-auto w-full max-w-[420px]">
          <View className="mb-6 items-center">
            <Image
              source={require("../../../assets/images/logo.jpg")}
              style={{ height: isCompact ? 72 : 88, width: isCompact ? 72 : 88 }}
              className="mb-4 rounded-2xl border border-white"
              resizeMode="contain"
            />
            <Text className="text-center text-3xl font-bold text-slate-900">
              Bitácora Digital
            </Text>
            <Text className="mt-2 text-center text-base text-slate-500">
              Sistema de gestión vehicular ACLO
            </Text>
          </View>

          <Card>
            <Text className="mb-1 text-xl font-bold text-slate-900">
              Iniciar sesión
            </Text>
            <Text className="mb-6 text-sm text-slate-500">
              Accede con tu cuenta asignada.
            </Text>

            <TextField
              label="Correo electrónico"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="ejemplo@aclo.org"
              editable={!isBusy}
            />

            <View className="mb-6">
              <Text className="mb-2 text-sm font-semibold text-slate-700">
                Contraseña
              </Text>
              <View className="flex-row items-center rounded-xl border border-slate-300 bg-slate-50">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Ingresa tu contraseña"
                  placeholderTextColor="#94a3b8"
                  editable={!isBusy}
                  className="flex-1 px-4 py-3 text-base text-slate-900"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="px-4"
                  disabled={isBusy}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#475569"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <AppButton
              title={isBusy ? "Verificando..." : "Acceder"}
              icon="log-in-outline"
              onPress={handleLogin}
              loading={isBusy}
            />

            {user && (
              <InfoBox
                title="Sesión activa"
                text={`Usuario: ${user.email} · Rol: ${user.rol || "Sin asignar"}`}
                tone="green"
                icon="lock-closed-outline"
              />
            )}
          </Card>

          <View className="mt-6 items-center">
            {isBusy && <ActivityIndicator color="#047857" size="small" />}
            <Text className="mt-4 text-center text-xs text-slate-400">
              Fundación ACLO © 2025
            </Text>
          </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
