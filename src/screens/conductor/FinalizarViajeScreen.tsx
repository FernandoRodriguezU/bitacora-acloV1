import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { db } from "../../config/firebaseConfig";
import { useBitacoraById } from "../../hooks/useBitacora";
import {
  AppButton,
  Card,
  EmptyState,
  InfoBox,
  ScreenHeader,
  SectionTitle,
  TextField,
} from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "FinalizarViaje">;

const FinalizarViajeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { bitacoraId, conductorId, conductorNombre } = route.params;
  const { bitacora, loading } = useBitacoraById(bitacoraId);
  const [kmFin, setKmFin] = useState("");
  const [informeFinal, setInformeFinal] = useState("");
  const [obsFinal, setObsFinal] = useState("");
  const [guardando, setGuardando] = useState(false);

  if (loading || !bitacora) {
    return (
      <View className="flex-1 justify-center bg-slate-100 px-6">
        {loading ? (
          <View className="items-center">
            <ActivityIndicator size="large" color="#b91c1c" />
            <Text className="mt-4 text-slate-500">Cargando información...</Text>
          </View>
        ) : (
          <>
            <EmptyState
              title="Bitácora no encontrada"
              text="No se pudo cargar la información."
              icon="alert-circle-outline"
            />
            <AppButton
              title="Volver"
              icon="arrow-back-outline"
              tone="slate"
              variant="soft"
              onPress={() => navigation.goBack()}
            />
          </>
        )}
      </View>
    );
  }

  const kmFinNumber = Number(kmFin);
  const kmFinEsNumero = kmFin.trim().length > 0 && !Number.isNaN(kmFinNumber);
  const kmValido = kmFinEsNumero && kmFinNumber >= bitacora.kmInicio;
  const kmRecorridos = kmValido ? kmFinNumber - bitacora.kmInicio : 0;

  const handleFinalizar = async () => {
    if (!kmFinEsNumero) {
      Alert.alert("Error", "Ingresa un kilometraje final válido.");
      return;
    }

    if (kmFinNumber < bitacora.kmInicio) {
      Alert.alert("Advertencia", "El kilometraje final no puede ser menor al inicial.");
      return;
    }

    if (!informeFinal.trim()) {
      Alert.alert("Error", "Ingresa el informe de lo realizado en el viaje.");
      return;
    }

    try {
      setGuardando(true);
      const nuevaObs =
        (bitacora.observaciones || "") +
        (obsFinal.trim() ? `\n[Final]: ${obsFinal.trim()}` : "");

      await updateDoc(doc(db, "bitacoras", bitacora.id), {
        kmFin: kmFinNumber,
        fechaLlegada: serverTimestamp(),
        estadoViaje: "finalizado",
        informeFinal: informeFinal.trim(),
        observaciones: nuevaObs,
      });
      await updateDoc(doc(db, "conductores", conductorId), {
        tieneViajeActivo: false,
        viajeActivoId: null,
      });
      await updateDoc(doc(db, "vehiculos", bitacora.vehiculoId), {
        disponible: true,
        estado: "disponible",
        conductorId: null,
        viajeActivoId: null,
      });

      Alert.alert("Viaje finalizado", "El vehículo ahora está disponible.", [
        {
          text: "Aceptar",
          onPress: () => navigation.reset({ index: 0, routes: [{ name: "ConductorHome" }] }),
        },
      ]);
    } catch (error) {
      console.error("Error finalizando viaje:", error);
      Alert.alert("Error", "No se pudo finalizar el viaje. Intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Finalizar viaje" subtitle="Completar recorrido" icon="flag-outline" tone="red">
          <View className="rounded-xl bg-white/10 p-3">
            <Text className="text-sm text-white">
              <Text className="font-semibold">Conductor:</Text> {conductorNombre}
            </Text>
            <Text className="mt-1 text-sm text-white">
              <Text className="font-semibold">ID:</Text> {bitacora.id}
            </Text>
          </View>
        </ScreenHeader>

        <View className="px-6 py-6">
          <Card>
            <SectionTitle
              title="Resumen del recorrido"
              subtitle="Revisa el kilometraje antes de cerrar la bitácora."
            />
            <View className="flex-row items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
              <View className="flex-1">
                <Text className="text-xs text-slate-500">Inicial</Text>
                <Text className="text-2xl font-bold text-emerald-800">{bitacora.kmInicio} km</Text>
              </View>
              <View className="flex-1 items-end">
                <Text className="text-xs text-slate-500">Final</Text>
                <Text className={`text-2xl font-bold ${kmValido ? "text-red-800" : "text-slate-400"}`}>
                  {kmFin || "---"} km
                </Text>
              </View>
            </View>

            {kmFin.trim().length > 0 && !kmValido && (
              <Text className="mt-4 text-center text-sm font-semibold text-red-700">
                El kilometraje final debe ser mayor o igual al inicial.
              </Text>
            )}

            {kmValido && (
              <Text className="mt-4 text-center text-sm font-semibold text-slate-700">
                Distancia recorrida: {kmRecorridos} km
              </Text>
            )}
          </Card>

          <Card>
            <SectionTitle title="Datos finales" />
            <TextField
              label="Kilometraje final *"
              value={kmFin}
              onChangeText={setKmFin}
              keyboardType="numeric"
              placeholder={`Mayor o igual a ${bitacora.kmInicio} km`}
            />
            <TextField
              label="Informe de lo realizado *"
              value={informeFinal}
              onChangeText={setInformeFinal}
              multiline
              numberOfLines={4}
              placeholder="Describe dónde se trabajó, qué se hizo y cualquier resultado importante"
              style={{ minHeight: 110, textAlignVertical: "top" }}
            />
            <TextField
              label="Observación final"
              value={obsFinal}
              onChangeText={setObsFinal}
              multiline
              numberOfLines={4}
              placeholder="Notas adicionales al finalizar el viaje"
              style={{ minHeight: 110, textAlignVertical: "top" }}
            />
          </Card>

          <InfoBox
            title="Importante"
            text="Al finalizar el viaje, el vehículo quedará disponible automáticamente y esta bitácora pasará a historial."
            tone="amber"
            icon="alert-circle-outline"
          />

          <View className="gap-3">
            <AppButton
              title="Finalizar viaje"
              icon="flag-outline"
              tone="red"
              disabled={!kmValido}
              loading={guardando}
              onPress={handleFinalizar}
            />
            <AppButton
              title="Cancelar"
              icon="arrow-back-outline"
              tone="slate"
              variant="soft"
              onPress={() => navigation.goBack()}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default FinalizarViajeScreen;
