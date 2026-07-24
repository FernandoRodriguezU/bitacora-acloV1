import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Switch, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { db } from "../../config/firebaseConfig";
import { AppButton, Card, FlowSteps, InfoBox, ScreenHeader, SectionTitle, TextField } from "../../components/ui/AppUI";

type Props = NativeStackScreenProps<RootStackParamList, "RegistroBitacora">;

const checklistLabels = [
  "Licencia vigente",
  "Herramientas y accesorios auxiliares",
  "Inspección técnica vehicular",
  "Buen estado general del vehículo",
];

const RegistroBitacoraScreen: React.FC<Props> = ({ route, navigation }) => {
  const { conductorId, conductorNombre, vehiculoId, vehiculoDescripcion } = route.params;

  const [kmInicio, setKmInicio] = useState("");
  const [destino, setDestino] = useState("");
  const [motivo, setMotivo] = useState("");
  const [actividadRealizada, setActividadRealizada] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [acompananteInterno, setAcompananteInterno] = useState("");
  const [acompananteExterno, setAcompananteExterno] = useState("");
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [checklist, setChecklist] = useState([false, false, false, false]);
  const [combustibleMonto, setCombustibleMonto] = useState("");
  const [combustibleFactura, setCombustibleFactura] = useState("");
  const [guardando, setGuardando] = useState(false);

  const toggleChecklist = (index: number) => {
    setChecklist((current) => current.map((value, i) => (i === index ? !value : value)));
  };

  const handleGuardar = async () => {
    if (!kmInicio || isNaN(Number(kmInicio))) {
      Alert.alert("Error", "Ingresa un kilometraje inicial válido.");
      return;
    }

    if (!motivo.trim()) {
      Alert.alert("Error", "Ingresa un motivo del viaje.");
      return;
    }

    if (!destino.trim()) {
      Alert.alert("Error", "Ingresa el destino o lugar del viaje.");
      return;
    }

    if (!actividadRealizada.trim()) {
      Alert.alert("Error", "Ingresa la actividad o trabajo a realizar.");
      return;
    }

    if (acompananteExterno.trim() && !aceptaTerminos) {
      Alert.alert("Aviso", "Debes aceptar la autorización si registras un acompañante externo.");
      return;
    }

    if (checklist.some((item) => !item)) {
      Alert.alert("Checklist incompleto", "Debes marcar los 4 puntos del checklist de salida.");
      return;
    }

    if (combustibleMonto.trim() && !combustibleFactura.trim()) {
      Alert.alert("Datos de combustible", "Ingresa también el número de factura o recibo.");
      return;
    }

    if (combustibleMonto.trim() && isNaN(Number(combustibleMonto.trim()))) {
      Alert.alert("Datos de combustible", "El monto de combustible en Bs debe ser un número.");
      return;
    }

    try {
      setGuardando(true);
      const combustibleNumero = combustibleMonto.trim() ? Number(combustibleMonto.trim()) : null;
      const combustibleFacturaValor = combustibleMonto.trim() ? combustibleFactura.trim() || null : null;

      const bitacoraRef = await addDoc(collection(db, "bitacoras"), {
        conductorId,
        vehiculoId,
        fechaSalida: serverTimestamp(),
        estadoViaje: "enCurso",
        kmInicio: Number(kmInicio),
        kmFin: null,
        destino: destino.trim(),
        motivo: motivo.trim(),
        actividadRealizada: actividadRealizada.trim(),
        informeFinal: "",
        observaciones: observaciones.trim(),
        acompananteInterno: acompananteInterno.trim(),
        acompananteExterno: acompananteExterno.trim(),
        aceptaTerminos,
        checklistSalida: {
          licenciaVigente: checklist[0],
          herramientasAccesorios: checklist[1],
          inspeccionTecnica: checklist[2],
          buenEstadoVehiculo: checklist[3],
        },
        combustibleMonto: combustibleNumero,
        combustibleFactura: combustibleFacturaValor,
      });

      const viajeId = bitacoraRef.id;
      await updateDoc(doc(db, "conductores", conductorId), {
        tieneViajeActivo: true,
        viajeActivoId: viajeId,
      });
      await updateDoc(doc(db, "vehiculos", vehiculoId), {
        disponible: false,
        estado: "ocupado",
        conductorId,
        viajeActivoId: viajeId,
      });

      Alert.alert("Viaje iniciado", "La bitácora se registró correctamente.", [
        {
          text: "Continuar",
          onPress: () => {
            navigation.reset({
              index: 0,
              routes: [
                {
                  name: "ViajeEnCurso",
                  params: { conductorId, conductorNombre, viajeActivoId: viajeId },
                },
              ],
            });
          },
        },
      ]);
    } catch (error) {
      console.error("Error guardando bitácora:", error);
      Alert.alert("Error", "No se pudo registrar la bitácora. Intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Registro de bitácora" subtitle="Paso 3 de 3" icon="clipboard-outline">
          <View className="rounded-xl bg-white/10 p-3">
            <Text className="text-sm text-white">
              <Text className="font-semibold">Conductor:</Text> {conductorNombre}
            </Text>
            <Text className="mt-1 text-sm text-white">
              <Text className="font-semibold">Vehículo:</Text> {vehiculoDescripcion}
            </Text>
          </View>
        </ScreenHeader>

        <View className="px-6 py-6">
          <FlowSteps currentStep={3} steps={["Conductor", "Vehículo", "Salida"]} />

          <Card>
            <SectionTitle title="Checklist de salida" />
            {checklistLabels.map((label, index) => (
              <View
                key={label}
                className="flex-row items-center justify-between border-b border-slate-100 py-3"
              >
                <Text className="mr-3 flex-1 text-sm text-slate-700">{label}</Text>
                <Switch
                  value={checklist[index]}
                  onValueChange={() => toggleChecklist(index)}
                  trackColor={{ false: "#cbd5e1", true: "#86efac" }}
                  thumbColor={checklist[index] ? "#047857" : "#f8fafc"}
                />
              </View>
            ))}
          </Card>

          <Card>
            <SectionTitle title="Datos del viaje" />
            <TextField label="Kilometraje inicial *" value={kmInicio} onChangeText={setKmInicio} keyboardType="numeric" placeholder="Ej: 15000" />
            <TextField label="Destino o lugar del viaje *" value={destino} onChangeText={setDestino} placeholder="Ej: Comunidad San Pedro" />
            <TextField label="Motivo del viaje *" value={motivo} onChangeText={setMotivo} placeholder="Ej: Reunión en oficina central" />
            <TextField
              label="Actividad a realizar *"
              value={actividadRealizada}
              onChangeText={setActividadRealizada}
              multiline
              numberOfLines={3}
              placeholder="Describe el trabajo, visita, entrega o gestión que se realizará"
              style={{ minHeight: 90, textAlignVertical: "top" }}
            />
            <TextField
              label="Observaciones"
              value={observaciones}
              onChangeText={setObservaciones}
              multiline
              numberOfLines={3}
              placeholder="Notas adicionales sobre el viaje"
              style={{ minHeight: 90, textAlignVertical: "top" }}
            />
            <TextField label="Acompañante interno" value={acompananteInterno} onChangeText={setAcompananteInterno} placeholder="Nombre del acompañante" />
            <TextField label="Acompañante externo" value={acompananteExterno} onChangeText={setAcompananteExterno} placeholder="Nombre del acompañante externo" />

            <View className="flex-row items-center rounded-xl border border-sky-200 bg-sky-50 p-3">
              <Text className="mr-3 flex-1 text-xs text-sky-800">
                Confirmo autorización para acompañante externo
              </Text>
              <Switch
                value={aceptaTerminos}
                onValueChange={setAceptaTerminos}
                trackColor={{ false: "#cbd5e1", true: "#93c5fd" }}
                thumbColor={aceptaTerminos ? "#0369a1" : "#f8fafc"}
              />
            </View>
          </Card>

          <Card>
            <SectionTitle title="Combustible" subtitle="Opcional, solo si cargaste combustible." />
            <TextField label="Monto de combustible (Bs)" value={combustibleMonto} onChangeText={setCombustibleMonto} keyboardType="numeric" placeholder="Ej: 150" />
            <TextField label="Número de factura o recibo" value={combustibleFactura} onChangeText={setCombustibleFactura} keyboardType="numeric" placeholder="Ej: 123456" />
          </Card>

          <InfoBox
            title="Importante"
            text="Completa los campos obligatorios y el checklist antes de iniciar el viaje."
            tone="amber"
            icon="alert-circle-outline"
          />

          {guardando ? (
            <View className="mb-6 items-center rounded-xl bg-emerald-700 py-5">
              <ActivityIndicator color="#fff" />
              <Text className="mt-2 text-sm font-semibold text-white">Guardando bitácora...</Text>
            </View>
          ) : (
            <AppButton title="Guardar e iniciar viaje" icon="play-outline" onPress={handleGuardar} />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default RegistroBitacoraScreen;
