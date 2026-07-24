import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { addDoc, collection, doc, Timestamp, updateDoc } from "firebase/firestore";
import React, { useState } from "react";
import {
  Alert, Button, Image,
  Pressable,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import { db } from "../../src/config/firebase";
import { useAuth } from "../../src/context/AuthContext";

// Define los puntos del checklist aquí
const CHECKLIST_PUNTOS = [
  { key: "licencia", label: "¿Porta licencia de conducir?" },
  { key: "extintor", label: "¿Cuenta con extintor?" },
  { key: "soat", label: "¿SOAT vigente?" },
  { key: "luces", label: "¿Luces funcionales?" },
];

export default function RegistroBitacora() {
  const { user } = useAuth();
  const router = useRouter();
  const { vehiculoId } = useLocalSearchParams();

  // --- Checklist de salida ---
  const [checklist, setChecklist] = useState<{ [key: string]: boolean }>({
    licencia: false,
    extintor: false,
    soat: false,
    luces: false,
  });

  const [kmInicio, setKmInicio] = useState("");
  const [kmFin, setKmFin] = useState("");
  const [motivo, setMotivo] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [acompananteInterno, setAcompananteInterno] = useState("");
  const [acompananteExterno, setAcompananteExterno] = useState("");
  const [aceptaTerminos, setAceptaTerminos] = useState<null | boolean>(null);

  // Maneja los puntos del checklist
  const toggleChecklist = (key: string) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // 📸 Seleccionar imagen (solo visual)
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  // 💾 Guardar bitácora
  const guardarRegistro = async () => {
    // Validación de checklist (todos los puntos deben estar true)
    const incompletos = Object.entries(checklist).filter(([, v]) => v !== true);
    if (incompletos.length > 0) {
      Alert.alert("Checklist incompleto", "Debes completar todos los puntos del checklist.");
      return;
    }
    if (!kmInicio || !acompananteInterno) {
      Alert.alert("Campos obligatorios", "Debes completar km inicial y acompañante institucional.");
      return;
    }
    if (acompananteExterno && aceptaTerminos !== true) {
      Alert.alert("Debe aceptar los términos", "Para registrar un acompañante externo debe aceptar los términos y condiciones.");
      return;
    }
    try {
      const docRef = await addDoc(collection(db, "bitacoras"), {
        conductor: user?.email || "sin usuario",
        vehiculo: vehiculoId || "",
        kmInicio: parseFloat(kmInicio),
        kmFin: kmFin ? parseFloat(kmFin) : 0,
        motivo,
        observaciones,
        checklist,
        acompananteInterno,
        acompananteExterno: acompananteExterno || null,
        aceptaTerminos: acompananteExterno ? aceptaTerminos : null,
        fechaSalida: Timestamp.now(),
      });
      await updateDoc(doc(db, "vehiculos", String(vehiculoId)), { viajeActivoId: docRef.id });
      Alert.alert("✅ Registro guardado", "La bitácora se registró correctamente.");
      router.replace("/conductor-home");
    } catch (error: any) {
      Alert.alert("❌ Error", error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Volver */}
      <Pressable onPress={() => router.back()} style={{ marginBottom: 8 }}>
        <Text style={{ color: "#218462", fontWeight: "bold" }}>← Volver</Text>
      </Pressable>

      <Text style={styles.title}>Registro de Bitácora</Text>
      {/* Checklist moderno */}
      <View style={styles.cardChecklist}>
        <Text style={{ fontWeight: "bold", fontSize: 17, marginBottom: 10, color: "#009245" }}>Checklist de salida</Text>
        {CHECKLIST_PUNTOS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={styles.checklistItem}
            onPress={() => toggleChecklist(p.key)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.circle,
                checklist[p.key] ? styles.circleActive : styles.circleInactive,
              ]}
            />
            <Text style={styles.checklistLabel}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text>Conductor:</Text>
      <TextInput value={user?.email || ""} editable={false} style={styles.inputDisabled} />
      <Text>Kilometraje inicial (*):</Text>
      <TextInput value={kmInicio} onChangeText={setKmInicio} placeholder="Ej. 45300" keyboardType="numeric" style={styles.input} />
      <Text>Kilometraje final:</Text>
      <TextInput value={kmFin} onChangeText={setKmFin} placeholder="Ej. 45350" keyboardType="numeric" style={styles.input} />
      <Text>Motivo del viaje:</Text>
      <TextInput value={motivo} onChangeText={setMotivo} placeholder="Ej. Entrega de materiales" style={styles.input} />
      <Text>Observaciones:</Text>
      <TextInput value={observaciones} onChangeText={setObservaciones} multiline numberOfLines={3} placeholder="Comentarios adicionales" style={styles.input} />
      <Text>Acompañante institucional (*):</Text>
      <TextInput value={acompananteInterno} onChangeText={setAcompananteInterno} placeholder="Nombre(s) del personal ACLo" style={styles.input} />
      <Text>Acompañante externo (opcional):</Text>
      <TextInput value={acompananteExterno} onChangeText={(txt) => { setAcompananteExterno(txt); if (txt === "") setAceptaTerminos(null); }} placeholder="Ej. Juan Pérez" style={styles.input} />
      {/* Términos */}
      {acompananteExterno !== "" && (
        <View style={{ marginBottom: 20 }}>
          <Text style={{ marginBottom: 10, fontWeight: "600" }}>¿Acepta los términos y condiciones de ACLo Tarija?</Text>
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity onPress={() => setAceptaTerminos(true)} style={{ marginRight: 25 }}>
              <View style={styles.radioContainer}>
                <View style={[styles.radioCircle, aceptaTerminos === true && styles.radioSelected]} />
                <Text>Sí</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setAceptaTerminos(false)}>
              <View style={styles.radioContainer}>
                <View style={[styles.radioCircle, aceptaTerminos === false && styles.radioSelected]} />
                <Text>No</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <Button title="📷 Seleccionar Foto (solo vista)" onPress={pickImage} />
      {image && <Image source={{ uri: image }} style={styles.imagePreview} />}
      <Button title="Guardar Bitácora" color="#009245" onPress={guardarRegistro} />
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
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, color: "#218462", textAlign: "center" },
  cardChecklist: {
    backgroundColor: "#f7faff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
    borderColor: "#007AFF22",
    borderWidth: 1,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  circleActive: {
    backgroundColor: "#009245",
    borderColor: "#009245",
  },
  circleInactive: {
    backgroundColor: "#fff",
    borderColor: "#b0b0b0",
  },
  checklistLabel: {
    fontSize: 16,
    color: "#218462",
  },
  input: {
    borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 6, marginBottom: 14,
    fontSize: 16, backgroundColor: "#fff",
  },
  inputDisabled: {
    borderWidth: 1, borderColor: "#ccc", backgroundColor: "#eee", padding: 12, borderRadius: 6, marginBottom: 12, fontSize: 16,
  },
  radioContainer: { flexDirection: "row", alignItems: "center" },
  radioCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#007AFF", marginRight: 6 },
  radioSelected: { backgroundColor: "#007AFF" },
  imagePreview: { width: 200, height: 200, alignSelf: "center", marginVertical: 15, borderRadius: 10 },
});
