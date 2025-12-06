import { db } from "../firebase/Credenciales";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

/**
 * Obtiene el rol de un usuario
 */
export const obtenerRolUsuario = async (userId) => {
  try {
    const userRef = doc(db, "usuarios", userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data().rol || "cliente";
    }
    return "cliente";
  } catch (error) {
    console.error("Error obteniendo rol:", error);
    return "cliente";
  }
};

/**
 * Crea o actualiza el perfil de usuario con rol
 */
export const crearPerfilUsuario = async (userId, datos) => {
  try {
    const userRef = doc(db, "usuarios", userId);
    await setDoc(userRef, {
      ...datos,
      rol: datos.rol || "cliente",
      fechaCreacion: new Date()
    }, { merge: true });
    return true;
  } catch (error) {
    console.error("Error creando perfil:", error);
    throw error;
  }
};

/**
 * Cambia el rol de un usuario
 */
export const cambiarRolUsuario = async (userId, nuevoRol) => {
  try {
    const userRef = doc(db, "usuarios", userId);
    await updateDoc(userRef, {
      rol: nuevoRol,
      fechaActualizacion: new Date()
    });
    return true;
  } catch (error) {
    console.error("Error cambiando rol:", error);
    throw error;
  }
};