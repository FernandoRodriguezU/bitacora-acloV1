import { auth, db } from "@/src/config/firebase";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button, Provider as PaperProvider, Text, TextInput } from "react-native-paper";

export default function Register() {
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async () => {
    if (!nombreCompleto || !email || !password) {
      Alert.alert("Campos incompletos", "Por favor llena todos los campos.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Contraseña corta", "Debe tener al menos 6 caracteres.");
      return;
    }
    try {
      setLoading(true);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "usuarios", cred.user.uid), { 
        rol: "conductor",
        nombreCompleto
      });
      Alert.alert("Registro exitoso", "Ya puedes iniciar sesión.");
      router.replace("/login");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Text variant="headlineLarge" style={styles.title}>
          Registro
        </Text>
        <TextInput
          label="Nombre completo"
          mode="outlined"
          value={nombreCompleto}
          onChangeText={setNombreCompleto}
          style={styles.input}
          left={<TextInput.Icon icon="account-outline" />}
          outlineColor="#009245"
          activeOutlineColor="#009245"
        />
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
          {loading ? "Registrando..." : "Registrarse"}
        </Button>
        <Button
          mode="text"
          style={styles.loginLink}
          labelStyle={{ color: "#009245", fontWeight: "bold" }}
          onPress={() => router.replace("/login")}
        >
          ¿Ya tienes cuenta? Inicia sesión
        </Button>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#e6f9ef",
    padding: 22,
  },
  title: {
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 32,
    color: "#009245",
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 4,
    paddingVertical: 4,
    borderRadius: 8,
  },
  loginLink: {
    marginTop: 20,
    textAlign: "center",
    alignSelf: "center",
  },
});
