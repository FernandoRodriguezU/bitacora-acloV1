import { useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs, query, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Button, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { db } from "../../src/config/firebase";
import { useAuth } from "../../src/context/AuthContext";

export default function ConductorHome() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [nombreCompleto, setNombreCompleto] = useState("");
  const [vehiculos, setVehiculos] = useState<any[]>([]);
  const [viajeEnCurso, setViajeEnCurso] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  // Traer el nombre completo del usuario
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

  useEffect(() => {
    const cargarVehiculos = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, "vehiculos"));
        const snapshot = await getDocs(q);

        let viajeActivo = null;
        const disponibles: any[] = [];

        snapshot.forEach(docSnap => {
          const data = docSnap.data();
          if (
            data.conductorActual === user?.email &&
            data.disponible === false &&
            data.estado === "ocupado"
          ) {
            viajeActivo = { id: docSnap.id, ...data };
          } else if (data.disponible === true) {
            disponibles.push({ id: docSnap.id, ...data });
          }
        });

        setViajeEnCurso(viajeActivo);
        setVehiculos(disponibles);
      } catch (error) {
        console.log("Error al cargar vehículos:", error instanceof Error ? error.message : String(error));
      } finally {
        setLoading(false);
      }
    };

    cargarVehiculos();
  }, [refresh, user?.email]);

  const seleccionarVehiculo = async (vehiculo: any) => {
    try {
      await updateDoc(doc(db, "vehiculos", vehiculo.id), {
        disponible: false,
        estado: "ocupado",
        conductorActual: user?.email,
        viajeActivoId: "pendiente"
      });
      Alert.alert("Vehículo asignado", "Ahora debes registrar la bitácora.");
      router.replace(`/registro-bitacora?vehiculoId=${vehiculo.id}`);
      setRefresh(r => !r);
    } catch (error) {
      console.log("Error al seleccionar vehículo:", error instanceof Error ? error.message : String(error));
    }
  };

  const finalizarViaje = async () => {
    try {
      await updateDoc(doc(db, "vehiculos", viajeEnCurso.id), {
        disponible: true,
        estado: "disponible",
        conductorActual: null,
        viajeActivoId: null
      });
      Alert.alert("Viaje finalizado", "El vehículo ahora está disponible.");
      setViajeEnCurso(null);
      setRefresh(r => !r);
    } catch (error) {
      console.log("Error al finalizar viaje:", error instanceof Error ? error.message : String(error));
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <Text>Cargando vehículos...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.bienvenida}>
          Bienvenido, {nombreCompleto}
        </Text>
        <Pressable style={styles.btnCerrar} onPress={async () => {
          await logout();
          router.replace("/login");
        }}>
          <Text style={styles.txtCerrar}>Cerrar sesión</Text>
        </Pressable>
      </View>

      {viajeEnCurso ? (
        <View style={styles.cardViaje}>
          <Text style={styles.viajeTitulo}>🚗 Viaje en curso</Text>
          <Text style={styles.info}>Vehículo: <Text style={styles.resalta}>{viajeEnCurso.modelo}</Text> — Placa: <Text style={styles.resalta}>{viajeEnCurso.placa}</Text></Text>
          <Text style={styles.info}>Estado: <Text style={styles.resalta}>{viajeEnCurso.estado}</Text></Text>
          <Button title="Finalizar viaje" color="#009245" onPress={finalizarViaje} />
        </View>
      ) : (
        <>
          <Text style={styles.selecciona}>Selecciona un vehículo:</Text>
          {vehiculos.length === 0 ? (
            <Text style={styles.sinVehiculos}>No hay vehículos disponibles en este momento.</Text>
          ) : (
            vehiculos.map((vehiculo) => (
              <View key={vehiculo.id} style={styles.cardVehiculo}>
                <Text style={styles.info}>Modelo: <Text style={styles.resalta}>{vehiculo.modelo}</Text></Text>
                <Text style={styles.info}>Placa: <Text style={styles.resalta}>{vehiculo.placa}</Text></Text>
                <Button
                  title="Seleccionar vehículo"
                  color="#007AFF"
                  onPress={() => seleccionarVehiculo(vehiculo)}
                />
              </View>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    backgroundColor: "#f6faf6",
    minHeight: "100%",
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  bienvenida: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#009245"
  },
  btnCerrar: {
    backgroundColor: "#fff0f0",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e35a5a",
  },
  txtCerrar: {
    color: "#e32424",
    fontWeight: "bold"
  },
  cardViaje: {
    backgroundColor: "#e1fff3",
    borderRadius: 12,
    padding: 18,
    marginBottom: 26,
    elevation: 1,
  },
  viajeTitulo: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 7,
    color: "#007AFF",
  },
  resalta: {
    color: "#007AFF",
    fontWeight: "bold",
  },
  info: {
    fontSize: 16,
    marginBottom: 4,
  },
  selecciona: {
    fontWeight: "bold",
    marginBottom: 8,
    color: "#009245",
  },
  sinVehiculos: {
    color: "red",
    fontWeight: "bold"
  },
  cardVehiculo: {
    backgroundColor: "#f7fafd",
    borderRadius: 10,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#e0e6ef",
    elevation: 1,
  },
}); 