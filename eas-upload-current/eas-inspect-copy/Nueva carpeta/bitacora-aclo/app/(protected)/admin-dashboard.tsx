import { db } from "@/src/config/firebase";
import { useAuth } from "@/src/context/AuthContext";
import { router } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Provider as PaperProvider } from "react-native-paper";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [nombreCompleto, setNombreCompleto] = useState<string>("");

  useEffect(() => {
    const fetchNombre = async () => {
      if (user?.uid) {
        const docUser = await getDoc(doc(db, "usuarios", user.uid));
        if (docUser.exists()) {
          setNombreCompleto(docUser.data().nombreCompleto || user.email);
        } else {
          setNombreCompleto(user.email);
        }
      }
    };
    fetchNombre();
  }, [user?.uid]);

  if (user?.rol !== "admin") {
    return (
      <View style={styles.center}>
        <Text>Acceso solo para administradores.</Text>
      </View>
    );
  }

  return (
    <PaperProvider>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.titulo}>Dashboard Administrador</Text>
        <Text style={styles.subtitulo}>Bienvenido, {nombreCompleto}</Text>
        {/* Accesos rápidos */}
        <View style={styles.menu}>
          <Card style={styles.card} elevation={3}>
            <Card.Title
              title="Historial de Bitácoras"
              titleStyle={styles.cardTitle}
            />
            <Card.Content>
              <Text style={styles.cardText}>Consulta todos los registros realizados por los conductores.</Text>
            </Card.Content>
            <Card.Actions style={{ paddingHorizontal: 10, paddingBottom: 12 }}>
              <Button
                mode="contained"
                buttonColor="#009245"
                onPress={() => router.push("/historial-bitacora")}
                style={styles.fullWidthButton}
                labelStyle={{ color: "#fff", fontWeight: "bold" }}
                contentStyle={{ height: 46 }}
              >
                Ver historial
              </Button>
            </Card.Actions>
          </Card>
          <Card style={styles.card} elevation={3}>
            <Card.Title
              title="Reportes y Estadísticas"
              titleStyle={styles.cardTitle}
            />
            <Card.Content>
              <Text style={styles.cardText}>Visualiza gráficos y reportes para análisis rápido.</Text>
            </Card.Content>
            <Card.Actions style={{ paddingHorizontal: 10, paddingBottom: 12 }}>
              <Button
                mode="contained"
                buttonColor="#009245"
                onPress={() => router.push("/(protected)/reportes-bitacoras")}
                style={styles.fullWidthButton}
                labelStyle={{ color: "#fff", fontWeight: "bold" }}
                contentStyle={{ height: 46 }}
              >
                📊 Ver Reportes
              </Button>
            </Card.Actions>
          </Card>
          <Card style={styles.card} elevation={3}>
            <Card.Title
              title="Gestión de Vehículos"
              titleStyle={styles.cardTitle}
            />
            <Card.Content>
              <Text style={styles.cardText}>Agrega, edita y da de baja los vehículos de la flota.</Text>
            </Card.Content>
            <Card.Actions style={{ paddingHorizontal: 10, paddingBottom: 12 }}>
              <Button
                mode="contained"
                buttonColor="#009245"
                onPress={() => router.push("/admin-vehiculos")}
                style={styles.fullWidthButton}
                labelStyle={{ color: "#fff", fontWeight: "bold" }}
                contentStyle={{ height: 46 }}
              >
                Gestionar vehículos
              </Button>
            </Card.Actions>
          </Card>
        </View>
        <Button
          mode="contained"
          buttonColor="#d7263d"
          style={styles.logoutButton}
          labelStyle={{ color: "#fff", fontWeight: "bold" }}
          onPress={async () => {
            await logout();
            router.replace("/login");
          }}
        >
          Cerrar sesión
        </Button>
      </ScrollView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    alignItems: "center",
    backgroundColor: "#e6f9ef",
    minHeight: "100%",
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 8,
    textAlign: "center",
    color: "#009245",
  },
  subtitulo: {
    fontSize: 16,
    color: "#333",
    marginBottom: 28,
    textAlign: "center",
  },
  menu: {
    width: "100%",
    gap: 18,
  },
  card: {
    marginBottom: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
  },
  cardTitle: {
    color: "#222",
    fontWeight: "bold",
    fontSize: 18,
  },
  cardText: {
    fontSize: 15,
    color: "#333",
    marginBottom: 8,
  },
  fullWidthButton: {
    width: "100%",
    borderRadius: 8,
  },
  logoutButton: {
    marginTop: 30,
    borderRadius: 10,
    paddingVertical: 6,
    width: 200,
    alignSelf: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
