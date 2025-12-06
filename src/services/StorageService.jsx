  
 
import { supabase } from "../supabase/Credenciales"; 

 
const BUCKET_NAME = "productos"; 

/**
 * Sube un archivo de imagen a Supabase Storage y devuelve la URL de descarga.
 * @param {File} file El archivo de imagen (ej: .jpg, .png)
 * @param {string} vendedorId El ID del vendedor/usuario (UUID de Supabase Auth).
 * @returns {Promise<string>} La URL pública de la imagen.
 */
export const subirImagenProducto = async (file, vendedorId) => {
  if (!file || !vendedorId) {
    throw new Error("El archivo y el ID de vendedor son requeridos para la subida.");
  }

   
  const filePath = `products/${vendedorId}/${Date.now()}_${file.name.replace(/\s/g, '_')}`;

  try {
     
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600', 
        upsert: false, 
        contentType: file.type 
      });

    if (uploadError) {
      console.error("Error en la subida a Supabase Storage:", uploadError);
      throw new Error(`Fallo al subir la imagen al Storage: ${uploadError.message}`);
    }

   
    const { data: publicURLData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    if (!publicURLData.publicUrl) {
      throw new Error("Fallo al obtener la URL pública de la imagen.");
    }
    
    return publicURLData.publicUrl;

  } catch (error) {
    console.error("Error subiendo imagen:", error);
    throw new Error(error.message || "Fallo al subir la imagen al Storage.");
  }
};