import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { doc, updateDoc } from "firebase/firestore";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { db } from "../../config/firebaseConfig";
import { useBitacoraById } from "../../hooks/useBitacora";
import { AppButton, Card, EmptyState, InfoBox, ScreenHeader, SectionTitle, TextField } from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "EditarBitacora">;

const EditarBitacoraScreen: React.FC<Props> = ({ route, navigation }) => {
  const { bitacoraId, conductorNombre } = route.params;
  const { bitacora, loading } = useBitacoraById(bitacoraId);
  const [destino, setDestino] = useState("");
  const [motivo, setMotivo] = useState("");
  const [actividadRealizada, setActividadRealizada] = useState("");
  const [informeFinal, setInformeFinal] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (bitacora) {
      setDestino(bitacora.destino ?? "");
      setMotivo(bitacora.motivo);
      setActividadRealizada(bitacora.actividadRealizada ?? "");
      setInformeFinal(bitacora.informeFinal ?? "");
      setObservaciones(bitacora.observaciones);
    }
  }, [bitacora]);

  const handleGuardar = async () => {
    if (!bitacora) return;

    if (!motivo.trim()) {
      Alert.alert("Error", "El motivo no puede estar vacío.");
      return;
    }

    if (!destino.trim()) {
      Alert.alert("Error", "El destino no puede estar vacio.");
      return;
    }

    if (!actividadRealizada.trim()) {
      Alert.alert("Error", "La actividad realizada no puede estar vacia.");
      return;
    }

    try {
      setGuardando(true);
      await updateDoc(doc(db, "bitacoras", bitacora.id), {
        destino: destino.trim(),
        motivo: motivo.trim(),
        actividadRealizada: actividadRealizada.trim(),
        informeFinal: informeFinal.trim(),
        observaciones: observaciones.trim(),
      });

      Alert.alert("Cambios guardados", "La bitácora se actualizó correctamente.", [
        { text: "Continuar", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error("Error actualizando bitácora:", error);
      Alert.alert("Error", "No se pudo actualizar la bitácora. Intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  if (loading || !bitacora) {
    return (
      <View className="flex-1 justify-center bg-slate-100 px-6">
        {loading ? (
          <View className="items-center">
            <ActivityIndicator size="large" color="#0369a1" />
            <Text className="mt-4 text-slate-500">Cargando información...</Text>
          </View>
        ) : (
          <>
            <EmptyState title="Bitácora no encontrada" text="No se pudo cargar la información." icon="alert-circle-outline" />
            <AppButton title="Volver" icon="arrow-back-outline" tone="slate" variant="soft" onPress={() => navigation.goBack()} />
          </>
        )}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Editar bitácora" subtitle="Modificar información" icon="create-outline" tone="blue">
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
            <SectionTitle title="Información del viaje" />
            <TextField label="Destino o lugar del viaje *" value={destino} onChangeText={setDestino} placeholder="Ej: Comunidad San Pedro" />
            <TextField label="Motivo del viaje *" value={motivo} onChangeText={setMotivo} placeholder="Ej: Reunión en oficina central" />
            <TextField
              label="Actividad realizada *"
              value={actividadRealizada}
              onChangeText={setActividadRealizada}
              multiline
              numberOfLines={4}
              placeholder="Describe el trabajo, visita, entrega o gestion realizada"
              style={{ minHeight: 110, textAlignVertical: "top" }}
            />
            <TextField
              label="Informe final"
              value={informeFinal}
              onChangeText={setInformeFinal}
              multiline
              numberOfLines={4}
              placeholder="Detalle final de lo realizado"
              style={{ minHeight: 110, textAlignVertical: "top" }}
            />
            <TextField
              label="Observaciones"
              value={observaciones}
              onChangeText={setObservaciones}
              multiline
              numberOfLines={4}
              placeholder="Notas adicionales sobre el viaje"
              style={{ minHeight: 110, textAlignVertical: "top" }}
            />
          </Card>

          <InfoBox
            title="Nota"
            text="Puedes completar el destino, actividad, informe final y observaciones para que el PDF salga detallado."
          />

          <View className="gap-3">
            <AppButton title="Guardar cambios" icon="save-outline" loading={guardando} onPress={handleGuardar} />
            <AppButton title="Cancelar" icon="close-outline" tone="slate" variant="soft" onPress={() => navigation.goBack()} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default EditarBitacoraScreen;
