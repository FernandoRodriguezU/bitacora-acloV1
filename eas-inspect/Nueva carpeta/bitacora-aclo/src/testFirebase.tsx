import { addDoc, collection } from "firebase/firestore";
import { db } from "./config/firebase";

import { fixUserFields } from "./scripts/fixUserFields";

fixUserFields();

export async function testFirebase() {
  try {
    // Guarda un documento en la colección "test"
    await addDoc(collection(db, "test"), {
      mensaje: "Conexión correcta ✅",
      fecha: new Date().toISOString(),
    });
    alert("✅ Conectado a Firestore correctamente");
  } catch (error : any) {
    alert("❌ Error al conectar: " + error.message);
  }
}
