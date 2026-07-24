import { useAuth } from "@/src/context/AuthContext";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button, Provider as PaperProvider, Text, TextInput } from "react-native-paper";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Campos requeridos", "Por favor ingresa tu correo y contraseña");
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
      setTimeout(() => {
        if (email.trim().includes("admin")) {
          router.replace("/(protected)/admin-dashboard");
        } else {
          router.replace("/(protected)/registro-bitacora");
        }
      }, 500);
    } catch (error: any) {
      Alert.alert("❌ Error al iniciar sesión", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Text variant="headlineLarge" style={styles.title}>
          Iniciar sesión
        </Text>

        <TextInput
          label="Correo electrónico"
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          left={<TextInput.Icon icon="email-outline" />}
          outlineColor="#009245"
          activeOutlineColor="#009245"
        />

        <TextInput
          label="Contraseña"
          mode="outlined"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={styles.input}
          left={<TextInput.Icon icon="lock-outline" />}
          right={
            <TextInput.Icon
              icon={showPassword ? "eye-off-outline" : "eye-outline"}
              onPress={() => setShowPassword((v) => !v)}
            />
          }
          outlineColor="#009245"
          activeOutlineColor="#009245"
        />

        <Button
          mode="contained"
          onPress={onSubmit}
          loading={loading}
          style={styles.button}
          buttonColor="#009245"
          disabled={loading}
        >
          {loading ? "Ingresando..." : "Ingresar"}
        </Button>

        <Link href="/register" style={styles.link}>
          ¿No tienes cuenta? Regístrate
        </Link>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#e6f9ef", // verde muy suave
    padding: 22,
  },
  title: {
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 32,
    color: "#009245", // verde institucional
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 4,
    paddingVertical: 4,
    borderRadius: 8,
  },
  link: {
    color: "#009245",
    marginTop: 20,
    textAlign: "center",
    fontWeight: "bold",
  },
});
