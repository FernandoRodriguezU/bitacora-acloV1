
// app/_layout.tsx o donde esté tu RootLayout
import { Stack, useRouter } from "expo-router";
import React from "react";
import { AuthProvider } from "../src/context/AuthContext";

export default function RootLayout() {
  const router = useRouter();
  // Custom hook solo disponible dentro de AuthProvider
  // Solución: puedes mover la verificación de ruta protegida a cada layout de (protected), o...
  // Hacer aquí solo el Stack, y delegar el control al layout interno.
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  );
}
