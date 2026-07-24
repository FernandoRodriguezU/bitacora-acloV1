import { db } from "@/src/config/firebase";
import { useRouter } from "expo-router";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AdminVehiculos() {
  const [modelo, setModelo] = useState("");
  const [placa, setPlaca] = useState("");
  const [vehiculos, setVehiculos] = useState<any[]>([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nuevoModelo, setNuevoModelo] = useState("");
  const [nuevaPlaca, setNuevaPlaca] = useState("");
  const router = useRouter();

  useEffect(() => {
    obtenerVehiculos();
  }, []);

  async function obtenerVehiculos() {
    const snapshot = await getDocs(collection(db, "vehiculos"));
    setVehiculos(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  }

  async function agregarVehiculo() {
    if (!modelo.trim() || !placa.trim()) {
      Alert.alert("Campos requeridos", "Modelo y placa son obligatorios.");
      return;
    }
    await addDoc(collection(db, "vehiculos"), {
      modelo: modelo.trim(),
      placa: placa.trim(),
      disponible: true,
    });
    setModelo("");
    setPlaca("");
    obtenerVehiculos();
  }

  async function eliminarVehiculo(id: string) {
    await deleteDoc(doc(db, "vehiculos", id));
    obtenerVehiculos();
  }

  async function editarVehiculo(id: string) {
    await updateDoc(doc(db, "vehiculos", id), {
      modelo: nuevoModelo,
      placa: nuevaPlaca,
    });
    setEditandoId(null);
    setNuevoModelo("");
    setNuevaPlaca("");
    obtenerVehiculos();
  }

  async function cambiarEstado(id: string, disponible: boolean) {
    await updateDoc(doc(db, "vehiculos", id), { disponible: !disponible });
    obtenerVehiculos();
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Botón Volver */}
      <TouchableOpacity
        style={styles.volver}
        onPress={() => router.replace("/admin-dashboard")}
      >
        <Text style={styles.volverTxt}>← Volver al Dashboard</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>CRUD de Vehículos</Text>

      {/* Formulario */}
      <View style={styles.form}>
        <TextInput
          placeholder="Modelo"
          style={styles.input}
          value={modelo}
          onChangeText={setModelo}
        />
        <TextInput
          placeholder="Placa"
          style={styles.input}
          value={placa}
          onChangeText={setPlaca}
        />
        <TouchableOpacity style={styles.botonAgregar} onPress={agregarVehiculo}>
          <Text style={styles.txtBotonAgregar}>Agregar vehículo</Text>
        </TouchableOpacity>
      </View>

      {/* Listado de Vehículos */}
      {vehiculos.map((v) => (
        <View key={v.id} style={styles.card}>
          {editandoId === v.id ? (
            <View>
              <TextInput
                style={styles.input}
                value={nuevoModelo}
                placeholder="Modelo"
                onChangeText={setNuevoModelo}
              />
              <TextInput
                style={styles.input}
                value={nuevaPlaca}
                placeholder="Placa"
                onChangeText={setNuevaPlaca}
              />
              <TouchableOpacity
                style={styles.botonAgregar}
                onPress={() => editarVehiculo(v.id)}
              >
                <Text style={styles.txtBotonAgregar}>Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.botonEliminar, { marginTop: 5 }]}
                onPress={() => setEditandoId(null)}
              >
                <Text style={styles.txtBotonEliminar}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.label}>
                <Text style={{ fontWeight: "bold" }}>Modelo:</Text> {v.modelo}
              </Text>
              <Text style={styles.label}>
                <Text style={{ fontWeight: "bold" }}>Placa:</Text> {v.placa}
              </Text>
              <Text style={styles.label}>
                <Text style={{ fontWeight: "bold" }}>Estado:</Text>{" "}
                {v.disponible ? (
                  <Text style={{ color: "#18b038" }}>🟢 Disponible</Text>
                ) : (
                  <Text style={{ color: "#f32424" }}>🔴 Ocupado</Text>
                )}
              </Text>
              <View style={styles.row}>
                <TouchableOpacity
                  style={[
                    styles.botonEstado,
                    { backgroundColor: v.disponible ? "#f32424" : "#18b038" },
                  ]}
                  onPress={() => cambiarEstado(v.id, v.disponible)}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    {v.disponible ? "Marcar Ocupado" : "Disponible"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botonEditar}
                  onPress={() => {
                    setEditandoId(v.id);
                    setNuevoModelo(v.modelo);
                    setNuevaPlaca(v.placa);
                  }}
                >
                  <Text style={styles.txtBotonEditar}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botonEliminar}
                  onPress={() =>
                    Alert.alert(
                      "¿Eliminar?",
                      "¿Estás seguro de eliminar el vehículo?",
                      [
                        { text: "Cancelar", style: "cancel" },
                        {
                          text: "Eliminar",
                          style: "destructive",
                          onPress: () => eliminarVehiculo(v.id),
                        },
                      ]
                    )
                  }
                >
                  <Text style={styles.txtBotonEliminar}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

// ---- ESTILOS CRUD VEHÍCULOS ----
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: "#eafaf1",
    minHeight: "100%",
  },
  volver: {
    marginBottom: 7,
    marginTop: 4,
  },
  volverTxt: {
    color: "#218462",
    fontWeight: "bold",
    fontSize: 17,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00974a",
    textAlign: "center",
    marginVertical: 12,
  },
  form: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 16,
    marginBottom: 18,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  input: {
    backgroundColor: "#f3f3f3",
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    fontSize: 17,
    width: "100%",
  },
  botonAgregar: {
    backgroundColor: "#00974a",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 4,
  },
  txtBotonAgregar: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  label: {
    fontSize: 17,
    marginBottom: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    gap: 8,
  },
  botonEstado: {
    flex: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
  },
  botonEditar: {
    flex: 1,
    backgroundColor: "#eef0f7",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#00974a",
  },
  botonEliminar: {
    flex: 1,
    backgroundColor: "#fff0f0",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f32424",
  },
  txtBotonEditar: {
    color: "#888",
    fontSize: 16,
  },
  txtBotonEliminar: {
    color: "#f32424",
    fontWeight: "bold",
    fontSize: 16,
  },
});
