  import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";

export async function fixUserFields() {
  const usuariosRef = collection(db, "usuarios");
  const snapshot = await getDocs(usuariosRef);

  for (const d of snapshot.docs) {
    const data = d.data();

    // Solo actualiza si tiene los campos viejos
    if (data["correo electrónico"] || data["role"]) {
      const nuevo = {
        email: data["correo electrónico"] ?? data.email,
        rol: data["role"] ?? data.rol ?? "conductor",
      };

      console.log("🛠 Corrigiendo:", d.id, nuevo);
      await updateDoc(doc(db, "usuarios", d.id), nuevo);
    }
  }

  console.log("✅ Campos corregidos exitosamente");
}
  // Código comentado para evitar ejecuciones accidentales*/