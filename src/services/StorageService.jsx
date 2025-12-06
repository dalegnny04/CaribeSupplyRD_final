// src/services/StorageService.js

import { storage } from "../firebase/Credenciales"; // ⬅️ Asegúrate de exportar 'storage' aquí
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/**
 * Sube un archivo de imagen a Firebase Storage y devuelve la URL de descarga.
 * @param {File} file El archivo de imagen (ej: .jpg, .png)
 * @param {string} vendedorId El ID del vendedor/usuario para organizar el almacenamiento.
 * @returns {Promise<string>} La URL de descarga de la imagen.
 */
export const subirImagenProducto = async (file, vendedorId) => {
  if (!file || !vendedorId) {
    throw new Error("El archivo y el ID de vendedor son requeridos para la subida.");
  }

  // 1. Crea una referencia única en Firebase Storage
  // Ruta sugerida: products/[ID_VENDEDOR]/[TIMESTAMP]_[NOMBRE_ARCHIVO]
  const storageRef = ref(
    storage,
    `products/${vendedorId}/${Date.now()}_${file.name}`
  );

  try {
    // 2. Sube el archivo
    const snapshot = await uploadBytes(storageRef, file);

    // 3. Obtiene la URL de descarga
    const downloadURL = await getDownloadURL(snapshot.ref);

    return downloadURL;
  } catch (error) {
    console.error("Error subiendo imagen:", error);
    throw new Error("Fallo al subir la imagen al Storage.");
  }
};