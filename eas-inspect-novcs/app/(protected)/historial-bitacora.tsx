import { db } from "@/src/config/firebase";
import { router } from "expo-router";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import { Button, Card, Provider as PaperProvider, Text } from "react-native-paper";

export default function HistorialBitacora() {
  const [bitacoras, setBitacoras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dicVehiculos, setDicVehiculos] = useState<{[key:string]:string}>({});

  useEffect(() => {
    // 1. Trae todos los vehículos y crea diccionario {id: modelo}
    const fetchVehiculos = async () => {
      const snap = await getDocs(collection(db, "vehiculos"));
      const dic: {[key:string]: string} = {};
      snap.forEach(doc => {
        const datos = doc.data();
        dic[doc.id] = datos.modelo || doc.id;
      });
      setDicVehiculos(dic);
    };
    fetchVehiculos();
  }, []);

  useEffect(() => {
    // 2. Trae las bitácoras
    const obtenerBitacoras = async () => {
      try {
        const q = query(collection(db, "bitacoras"), orderBy("fechaSalida", "desc"));
        const snapshot = await getDocs(q);
        const registros = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBitacoras(registros);
      } catch (error: any) {
        console.log("❌ Error al obtener registros:", error.message);
      } finally {
        setLoading(false);
      }
    };
    obtenerBitacoras();
  }, []);

  return (
    <PaperProvider>
      <View style={{ flex: 1, padding: 16, backgroundColor: "#e6f9ef" }}>
        {/* Botón Volver */}
        <Pressable
          style={styles.volver}
          onPress={() => router.back()}
          android_ripple={{ color: "#b3e6cc" }}
        >
          <Text style={styles.volverTxt}>← Volver al Dashboard</Text>
        </Pressable>
        <Text style={styles.titulo}>Historial de Bitácoras</Text>
        <Button
          icon="chart-bar"
          mode="contained"
          buttonColor="#009245"
          onPress={() => router.push("/reportes-bitacoras")}
          style={{ marginBottom: 14, borderRadius: 8 }}
        >
          Ver Reportes y Estadísticas
        </Button>
        {loading ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text>Cargando registros...</Text>
          </View>
        ) : bitacoras.length === 0 ? (
          <View style={styles.centrado}>
            <Text>No hay registros en la bitácora 🚗</Text>
          </View>
        ) : (
          <FlatList
            data={bitacoras}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card style={styles.card}>
                <Card.Content>
                  <Text style={styles.texto}>
                    <Text style={styles.label}>Conductor:</Text> {item.conductor}
                  </Text>
                  <Text style={styles.texto}>
                    <Text style={styles.label}>Vehículo:</Text>{" "}
                    {dicVehiculos[item.vehiculo] || item.vehiculo}
                  </Text>
                  <Text style={styles.texto}>
                    <Text style={styles.label}>Motivo:</Text> {item.motivo || "-"}
                  </Text>
                  <Text style={styles.texto}>
                    <Text style={styles.label}>Km:</Text> {item.kmInicio} → {item.kmFin || "-"}
                  </Text>
                  <Text style={styles.texto}>
                    <Text style={styles.label}>Observaciones:</Text> {item.observaciones || "-"}
                  </Text>
                  <View style={styles.separador} />
                  <Text style={[styles.label, { marginBottom: 6 }]}>👥 Acompañantes:</Text>
                  <Text style={styles.texto}>
                    <Text style={[styles.label, { color: "#007AFF" }]}>Interno (ACLo):</Text>{" "}
                    {item.acompananteInterno || "No registrado"}
                  </Text>
                  <Text style={styles.texto}>
                    <Text style={[styles.label, { color: "#FF5733" }]}>Externo:</Text>{" "}
                    {item.acompananteExterno || "Ninguno"}
                  </Text>
                  {item.acompananteExterno && (
                    <Text style={styles.texto}>
                      <Text style={styles.label}>Aceptó términos:</Text>{" "}
                      {item.aceptaTerminos ? "✅ Sí" : "❌ No"}
                    </Text>
                  )}
                  <Text style={styles.fecha}>
                    {item.fechaSalida?.seconds
                      ? new Date(item.fechaSalida.seconds * 1000).toLocaleString()
                      : ""}
                  </Text>
                </Card.Content>
              </Card>
            )}
          />
        )}
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  volver: {
    marginBottom: 7,
    marginTop: 4,
  },
  volverTxt: {
    color: "#218462",
    fontWeight: "bold",
    fontSize: 17,
  },
  centrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
    color: "#009245",
  },
  card: {
    backgroundColor: "#fff",
    paddingHorizontal: 6,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    overflow: "hidden",
  },
  separador: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 8,
  },
  texto: {
    fontSize: 15,
    marginBottom: 3,
    color: "#2a2a2a",
  },
  label: {
    fontWeight: "bold",
    color: "#222",
  },
  fecha: {
    marginTop: 6,
    fontSize: 12,
    color: "#777",
    textAlign: "right",
  },
});
