// src/screens/conductor/RegistroBitacoraScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { db } from "../../config/firebaseConfig";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

type Props = NativeStackScreenProps<RootStackParamList, "RegistroBitacora">;

const RegistroBitacoraScreen: React.FC<Props> = ({ route, navigation }) => {
  const { conductorId, conductorNombre, vehiculoId, vehiculoDescripcion } =
    route.params;

  // Datos básicos
  const [kmInicio, setKmInicio] = useState<string>("");
  const [motivo, setMotivo] = useState<string>("");
  const [observaciones, setObservaciones] = useState<string>("");
  const [acompananteInterno, setAcompananteInterno] = useState<string>("");
  const [acompananteExterno, setAcompananteExterno] = useState<string>("");
  const [aceptaTerminos, setAceptaTerminos] = useState<boolean>(false);

  // ✅ Checklist de salida
  const [chkLicencia, setChkLicencia] = useState<boolean>(false);
  const [chkHerramientas, setChkHerramientas] = useState<boolean>(false);
  const [chkInspeccion, setChkInspeccion] = useState<boolean>(false);
  const [chkBuenEstado, setChkBuenEstado] = useState<boolean>(false);

  // ⛽ Combustible
  const [combustibleMonto, setCombustibleMonto] = useState<string>("");
  const [combustibleFactura, setCombustibleFactura] = useState<string>("");

  const [guardando, setGuardando] = useState<boolean>(false);

  const handleGuardar = async () => {
    // Validaciones básicas
    if (!kmInicio || isNaN(Number(kmInicio))) {
      Alert.alert("❌ Error", "Ingresa un kilómetro inicial válido.");
      return;
    }

    if (!motivo.trim()) {
      Alert.alert("❌ Error", "Ingresa un motivo del viaje.");
      return;
    }

    if (acompananteExterno.trim() && !aceptaTerminos) {
      Alert.alert(
        "⚠️ Aviso",
        "Debes aceptar los términos si registras un acompañante externo."
      );
      return;
    }

    // ✅ Checklist completo
    if (!chkLicencia || !chkHerramientas || !chkInspeccion || !chkBuenEstado) {
      Alert.alert(
        "⚠️ Checklist incompleto",
        "Debes marcar los 4 puntos del checklist de salida."
      );
      return;
    }

    // ⛽ Si hay combustible, debe haber número de factura
    if (combustibleMonto.trim() && !combustibleFactura.trim()) {
      Alert.alert(
        "⛽ Datos de combustible",
        "Ingresaste combustible cargado, por favor ingresa también el número de factura."
      );
      return;
    }

    // Opcional: validar que combustibleMonto sea numérico si se completa
    if (
      combustibleMonto.trim() &&
      isNaN(Number(combustibleMonto.trim()))
    ) {
      Alert.alert(
        "⛽ Datos de combustible",
        "El monto de combustible debe ser un número."
      );
      return;
    }

    try {
      setGuardando(true);

      const combustibleNumero = combustibleMonto.trim()
        ? Number(combustibleMonto.trim())
        : null;

      const combustibleFacturaValor = combustibleMonto.trim()
        ? combustibleFactura.trim() || null
        : null;

      // 1. Crear bitácora
      const bitacoraRef = await addDoc(collection(db, "bitacoras"), {
        conductorId,
        vehiculoId,
        fechaSalida: serverTimestamp(),
        estadoViaje: "enCurso",
        kmInicio: Number(kmInicio),
        kmFin: null,
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
        acompananteInterno: acompananteInterno.trim(),
        acompananteExterno: acompananteExterno.trim(),
        aceptaTerminos,

        // ✅ Guardar checklist
        checklistSalida: {
          licenciaVigente: chkLicencia,
          herramientasAccesorios: chkHerramientas,
          inspeccionTecnica: chkInspeccion,
          buenEstadoVehiculo: chkBuenEstado,
        },

        // ⛽ Guardar combustible
        combustibleMonto: combustibleNumero,
        combustibleFactura: combustibleFacturaValor,
      });

      const viajeId = bitacoraRef.id;

      // 2. Actualizar conductor
      const conductorRef = doc(db, "conductores", conductorId);
      await updateDoc(conductorRef, {
        tieneViajeActivo: true,
        viajeActivoId: viajeId,
      });

      // 3. Actualizar vehículo
      const vehiculoRef = doc(db, "vehiculos", vehiculoId);
      await updateDoc(vehiculoRef, {
        disponible: false,
        estado: "ocupado",
        conductorId,
        viajeActivoId: viajeId,
      });

      Alert.alert(
        "✅ ¡Viaje iniciado!",
        "La bitácora se ha registrado correctamente y el viaje ha comenzado.",
        [
          {
            text: "Continuar",
            onPress: () => {
              // 4. Ir a la pantalla de Viaje en Curso
              navigation.reset({
                index: 0,
                routes: [
                  {
                    name: "ViajeEnCurso",
                    params: {
                      conductorId,
                      conductorNombre,
                      viajeActivoId: viajeId,
                    },
                  },
                ],
              });
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error guardando bitácora:", error);
      Alert.alert("❌ Error", "No se pudo registrar la bitácora. Intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        {/* Header */}
        <View 
          className="bg-green-600 pt-12 pb-8 px-6 rounded-b-3xl mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          {/* Título principal */}
          <View className="flex-row items-center mb-4">
            <View 
              className="w-16 h-16 rounded-full bg-white/20 items-center justify-center mr-4"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 4,
              }}
            >
              <Text className="text-3xl">📋</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/80 text-sm font-medium">
                Paso 3 de 3
              </Text>
              <Text className="text-white text-xl font-bold mt-1">
                Registro de Bitácora
              </Text>
            </View>
          </View>

          {/* Info del viaje */}
          <View className="bg-white/10 rounded-xl p-3 mt-2">
            <View className="flex-row items-center mb-2">
              <Text className="text-white/70 text-xs mr-2">👤</Text>
              <Text className="text-white text-sm">
                <Text className="font-semibold">Conductor:</Text> {conductorNombre}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-white/70 text-xs mr-2">🚗</Text>
              <Text className="text-white text-sm">
                <Text className="font-semibold">Vehículo:</Text> {vehiculoDescripcion}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* ✅ Checklist de salida */}
          <View 
            className="bg-white rounded-2xl p-5 mb-5"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-2">✅</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Checklist de Salida
              </Text>
            </View>

            {/* Item 1 */}
            <View className="flex-row items-center mb-3 pb-3 border-b border-gray-100">
              <Switch
                value={chkLicencia}
                onValueChange={setChkLicencia}
                trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                thumbColor={chkLicencia ? '#16A34A' : '#9CA3AF'}
              />
              <Text className="ml-3 text-gray-700 text-sm flex-1">
                Licencia vigente
              </Text>
              {chkLicencia && <Text className="text-green-600 text-lg">✓</Text>}
            </View>

            {/* Item 2 */}
            <View className="flex-row items-center mb-3 pb-3 border-b border-gray-100">
              <Switch
                value={chkHerramientas}
                onValueChange={setChkHerramientas}
                trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                thumbColor={chkHerramientas ? '#16A34A' : '#9CA3AF'}
              />
              <Text className="ml-3 text-gray-700 text-sm flex-1">
                Herramientas / accesorios auxiliares
              </Text>
              {chkHerramientas && <Text className="text-green-600 text-lg">✓</Text>}
            </View>

            {/* Item 3 */}
            <View className="flex-row items-center mb-3 pb-3 border-b border-gray-100">
              <Switch
                value={chkInspeccion}
                onValueChange={setChkInspeccion}
                trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                thumbColor={chkInspeccion ? '#16A34A' : '#9CA3AF'}
              />
              <Text className="ml-3 text-gray-700 text-sm flex-1">
                Inspección técnica vehicular
              </Text>
              {chkInspeccion && <Text className="text-green-600 text-lg">✓</Text>}
            </View>

            {/* Item 4 */}
            <View className="flex-row items-center">
              <Switch
                value={chkBuenEstado}
                onValueChange={setChkBuenEstado}
                trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                thumbColor={chkBuenEstado ? '#16A34A' : '#9CA3AF'}
              />
              <Text className="ml-3 text-gray-700 text-sm flex-1">
                Buen estado general del vehículo
              </Text>
              {chkBuenEstado && <Text className="text-green-600 text-lg">✓</Text>}
            </View>
          </View>

          {/* Datos del viaje */}
          <View 
            className="bg-white rounded-2xl p-5 mb-5"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-2">📍</Text>
              <Text className="text-gray-800 text-lg font-bold">
                Datos del Viaje
              </Text>
            </View>

            {/* Kilometraje inicial */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Kilometraje inicial *
              </Text>
              <TextInput
                value={kmInicio}
                onChangeText={setKmInicio}
                keyboardType="numeric"
                placeholder="Ej: 15000"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>

            {/* Motivo */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Motivo del viaje *
              </Text>
              <TextInput
                value={motivo}
                onChangeText={setMotivo}
                placeholder="Ej: Reunión en oficina central"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>

            {/* Observaciones */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Observaciones
              </Text>
              <TextInput
                value={observaciones}
                onChangeText={setObservaciones}
                multiline
                numberOfLines={3}
                placeholder="Notas adicionales sobre el viaje..."
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
                style={{ minHeight: 80, textAlignVertical: 'top' }}
              />
            </View>

            {/* Acompañante interno */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Acompañante interno
              </Text>
              <TextInput
                value={acompananteInterno}
                onChangeText={setAcompananteInterno}
                placeholder="Nombre del acompañante"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>

            {/* Acompañante externo */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Acompañante externo
              </Text>
              <TextInput
                value={acompananteExterno}
                onChangeText={setAcompananteExterno}
                placeholder="Nombre del acompañante externo"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>

            {/* Términos */}
            <View className="flex-row items-center bg-blue-50 border border-blue-200 rounded-xl p-3">
              <Switch
                value={aceptaTerminos}
                onValueChange={setAceptaTerminos}
                trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
                thumbColor={aceptaTerminos ? '#3B82F6' : '#9CA3AF'}
              />
              <Text className="ml-3 text-blue-800 text-xs flex-1">
                Acepto términos para acompañante externo
              </Text>
            </View>
          </View>

          {/* ⛽ Combustible */}
          <View 
            className="bg-white rounded-2xl p-5 mb-5"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-2">⛽</Text>
              <View className="flex-1">
                <Text className="text-gray-800 text-lg font-bold">
                  Combustible
                </Text>
                <Text className="text-gray-500 text-xs mt-1">
                  Opcional - Solo si cargaste combustible
                </Text>
              </View>
            </View>

            {/* Monto */}
            <View className="mb-4">
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Combustible cargado (monto o litros)
              </Text>
              <TextInput
                value={combustibleMonto}
                onChangeText={setCombustibleMonto}
                keyboardType="numeric"
                placeholder="Ej: 150"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>

            {/* Factura */}
            <View>
              <Text className="text-gray-700 text-sm font-semibold mb-2">
                Número de factura
              </Text>
              <TextInput
                value={combustibleFactura}
                onChangeText={setCombustibleFactura}
                keyboardType="numeric"
                placeholder="Ej: 123456"
                placeholderTextColor="#9CA3AF"
                className="bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-800"
              />
            </View>
          </View>

          {/* Info adicional */}
          <View className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-5">
            <View className="flex-row">
              <Text className="text-yellow-600 text-lg mr-2">⚠️</Text>
              <View className="flex-1">
                <Text className="text-yellow-800 text-sm font-semibold mb-1">
                  Importante
                </Text>
                <Text className="text-yellow-700 text-xs">
                  Asegúrate de completar todos los campos obligatorios (*) y el checklist antes de iniciar el viaje.
                </Text>
              </View>
            </View>
          </View>

          {/* Botón Guardar */}
          {guardando ? (
            <View className="bg-green-600 rounded-xl py-6 items-center justify-center mb-6">
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text className="text-white text-sm font-semibold mt-3">
                Guardando bitácora...
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleGuardar}
              activeOpacity={0.7}
              className="bg-green-600 rounded-xl py-4 items-center justify-center mb-6"
              style={{
                shadowColor: '#16A34A',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <View className="flex-row items-center">
                <Text className="text-2xl mr-2">🚀</Text>
                <Text className="text-white text-base font-bold">
                  Guardar e Iniciar Viaje
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Footer */}
          <View className="items-center py-4 mb-6">
            <Text className="text-gray-400 text-xs">
              Fundación ACLO © 2025
            </Text>
            <Text className="text-gray-400 text-xs mt-1">
              Sistema de Bitácora Digital
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default RegistroBitacoraScreen;