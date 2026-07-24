import { db } from "@/src/config/firebase";
import * as Print from "expo-print";
import { useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { collection, getDocs, orderBy, query, Timestamp, where } from "firebase/firestore";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";

// Cambia el logo según prefieras (elige una ruta local subida por ti)
const logoUrl = "https://i.imgur.com/ATesW2O.jpeg";

// 🔹 Obtener vehículos y crear diccionario id→modelo
async function obtenerDiccionarioVehiculos() {
  const snapshot = await getDocs(collection(db, "vehiculos"));
  const dicc: Record<string, string> = {};
  snapshot.forEach((doc) => {
    const data = doc.data();
    dicc[doc.id] = data.modelo || doc.id;
  });
  return dicc;
}

// 🔹 Obtener bitácoras entre fechas
async function obtenerBitacorasPorRango(fechaInicio: Date, fechaFin: Date) {
  try {
    const q = query(
      collection(db, "bitacoras"),
      where("fechaSalida", ">=", Timestamp.fromDate(fechaInicio)),
      where("fechaSalida", "<=", Timestamp.fromDate(fechaFin)),
      orderBy("fechaSalida", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.error("❌ Error al obtener bitácoras:", err);
    return [];
  }
}

// 🔹 Exportar bitácoras a PDF profesional
async function exportarBitacorasPDF(bitacoras: any[], titulo: string, diccVehiculos: Record<string, string>) {
  if (bitacoras.length === 0) {
    Alert.alert("Sin datos", "No hay registros para exportar");
    return;
  }
  const fechaActual = new Date();
  const dia = fechaActual.getDate().toString().padStart(2, "0");
  const mes = (fechaActual.getMonth() + 1).toString().padStart(2, "0");
  const año = fechaActual.getFullYear();
  const nombreArchivo = `${titulo.replace(/\s+/g, "_")}_${dia}-${mes}-${año}.pdf`;

  const html = `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #222;
          padding: 38px 18px 70px 18px;
          position: relative;
        }
        .marca-agua {
          position: fixed;
          top: 48%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.07;
          width: 400px;
          z-index: 0;
          pointer-events: none;
        }
        .logo-header {
          width: 120px;
          margin-bottom: 12px;
          display: block;
          margin-left: auto;
          margin-right: auto;
        }
        h1 {
          text-align: center;
          color: #00974a;
          margin-bottom: 8px;
          letter-spacing: 1px;
        }
        p {
          text-align: right;
          font-size: 12px;
          color: #555;
          margin-bottom: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          box-shadow: 0 2px 8px #d3eae2;
        }
        th, td {
          border: 1px solid #b8e2c4;
          padding: 7px 5px;
          text-align: left;
          font-size: 13px;
        }
        th {
          background-color: #e2fbe7;
          color: #00974a;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background: #f8fcfa;
        }
        .footer {
          position: fixed;
          left: 0;
          bottom: 0;
          width: 100%;
          font-size: 12px;
          color: #00974a88;
          text-align: right;
          padding: 8px 30px 8px 0;
          letter-spacing: 1px;
          z-index: 999;
        }
      </style>
    </head>
    <body>
      <img src="${logoUrl}" class="marca-agua" />
      <img src="${logoUrl}" class="logo-header" />
      <h1>${titulo}</h1>
      <p>Generado el ${fechaActual.toLocaleDateString()}</p>
      <table>
        <tr>
          <th>Conductor</th>
          <th>Vehículo</th>
          <th>Km Inicio</th>
          <th>Km Fin</th>
          <th>Motivo</th>
          <th>Observaciones</th>
          <th>Fecha</th>
        </tr>
        ${bitacoras
          .map(
            (b) => `
        <tr>
          <td>${b.conductor || "-"}</td>
          <td>${diccVehiculos[b.vehiculo] || b.vehiculo || "-"}</td>
          <td>${b.kmInicio || "-"}</td>
          <td>${b.kmFin || "-"}</td>
          <td>${b.motivo || "-"}</td>
          <td>${b.observaciones || "-"}</td>
          <td>${
            b.fechaSalida?.seconds
              ? new Date(b.fechaSalida.seconds * 1000).toLocaleString()
              : "-"
          }</td>
        </tr>
        `
          )
          .join("")}
      </table>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Aclo Tarija — Todos los derechos reservados. Desarrollado por Fernando Rodríguez Ugarte
      </div>
    </body>
  </html>`;

  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, {
    dialogTitle: "Compartir reporte",
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
  });
}

export default function ReportesBitacoras() {
  const [bitacoras, setBitacoras] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [titulo, setTitulo] = useState("Reporte de Bitácoras");
  const [diccVehiculos, setDiccVehiculos] = useState<Record<string, string>>({});
  const router = useRouter();

  // Cargar diccionario al montar el componente
  React.useEffect(() => {
    obtenerDiccionarioVehiculos().then(setDiccVehiculos);
  }, []);

  // 📆 Fechas semana y mes actual
  const hoy = new Date();
  const inicioSemana = new Date(hoy);
  inicioSemana.setDate(hoy.getDate() - hoy.getDay());
  const finSemana = new Date(inicioSemana);
  finSemana.setDate(inicioSemana.getDate() + 6);

  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);

  // 🔎 Cargar registros
  const cargarBitacoras = async (tipo: "semanal" | "mensual") => {
    setLoading(true);
    setTitulo(tipo === "semanal" ? "Reporte Semanal de Bitácoras" : "Reporte Mensual de Bitácoras");
    const registros =
      tipo === "semanal"
        ? await obtenerBitacorasPorRango(inicioSemana, finSemana)
        : await obtenerBitacorasPorRango(inicioMes, finMes);
    setBitacoras(registros);
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Botón Volver */}
      <Pressable
        style={styles.volver}
        onPress={() => router.back()}
        android_ripple={{ color: "#b3e6cc" }}
      >
        <Text style={styles.volverTxt}>← Volver al Dashboard</Text>
      </Pressable>

      <Text style={styles.titulo}> Reportes de Bitácoras</Text>

      {/* Botones grandes */}
      <View style={styles.botones}>
        <Pressable
          style={styles.botonVerde}
          onPress={() => cargarBitacoras("semanal")}
        >
          <Text style={styles.botonTxt}>Ver Semanal</Text>
        </Pressable>
        <Pressable
          style={styles.botonVerde}
          onPress={() => cargarBitacoras("mensual")}
        >
          <Text style={styles.botonTxt}>Ver Mensual</Text>
        </Pressable>
      </View>

      {/* Cargando */}
      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#00974a" />
          <Text>Cargando registros...</Text>
        </View>
      )}

      {/* Resultados */}
      {!loading && bitacoras.length > 0 && (
        <>
          <Text style={styles.subtitulo}>Total registros: {bitacoras.length}</Text>
          {bitacoras.map((b) => (
            <View key={b.id} style={styles.card}>
              <Text style={styles.texto}>
                <Text style={styles.label}>Conductor:</Text> {b.conductor}
              </Text>
              <Text style={styles.texto}>
                <Text style={styles.label}>Vehículo:</Text> {diccVehiculos[b.vehiculo] || b.vehiculo}
              </Text>
              <Text style={styles.texto}>
                <Text style={styles.label}>Km Inicio:</Text> {b.kmInicio}
              </Text>
              <Text style={styles.texto}>
                <Text style={styles.label}>Km Fin:</Text> {b.kmFin}
              </Text>
              <Text style={styles.texto}>
                <Text style={styles.label}>Motivo:</Text> {b.motivo}
              </Text>
              <Text style={styles.texto}>
                <Text style={styles.label}>Observaciones:</Text> {b.observaciones}
              </Text>
              <Text style={styles.texto}>
                <Text style={styles.label}>Fecha:</Text>{" "}
                {b.fechaSalida?.seconds
                  ? new Date(b.fechaSalida.seconds * 1000).toLocaleString()
                  : "-"}
              </Text>
            </View>
          ))}

          <Pressable
            style={styles.botonExportar}
            onPress={() => exportarBitacorasPDF(bitacoras, titulo, diccVehiculos)}
          >
            <Text style={styles.botonExportarTxt}>📥 Exportar PDF</Text>
          </Pressable>
        </>
      )}

      {!loading && bitacoras.length === 0 && (
        <Text style={{ marginTop: 20, color: "#888", textAlign: "center" }}>
          No hay registros en el rango seleccionado.
        </Text>
      )}
    </ScrollView>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f6faf6",
    flexGrow: 1,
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
    fontSize: 25,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 16,
    color: "#00974a",
  },
  botones: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 20,
  },
  botonVerde: {
    flex: 1,
    backgroundColor: "#00974a",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginHorizontal: 4,
  },
  botonTxt: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  texto: {
    fontSize: 16,
    marginBottom: 4,
  },
  label: {
    fontWeight: "bold",
  },
  subtitulo: {
    fontSize: 18,
    marginBottom: 10,
    fontWeight: "bold",
    color: "#218462",
  },
  botonExportar: {
    marginTop: 16,
    backgroundColor: "#218462",
    borderRadius: 8,
    padding: 13,
    alignItems: "center",
  },
  botonExportarTxt: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  loading: {
    alignItems: "center",
    marginTop: 30,
  },
});
  