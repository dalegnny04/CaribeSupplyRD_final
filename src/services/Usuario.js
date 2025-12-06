 import { supabase } from "../supabase/Credenciales"; // Importamos la instancia de Supabase

/**
 * Obtiene el rol de un usuario desde la tabla 'usuarios' de Supabase.
 * @param {string} userId - ID del usuario (UUID de auth.users).
 * @returns {Promise<string>} El rol del usuario o "cliente" por defecto.
 */
export const obtenerRolUsuario = async (userId) => {
  try {
    const { data, error, status } = await supabase
      .from("usuarios")
      .select("rol")
      .eq("id", userId)
      .single(); 

    if (error && status !== 406) {  
      
      console.error("Error al consultar rol:", error);
      return "cliente";
    }
    
    // Si data existe, devolvemos el rol, si no, devolvemos "cliente".
    return data?.rol || "cliente";
  } catch (error) {
    console.error("Error inesperado obteniendo rol:", error);
    return "cliente";
  }
};

/**
 *  
 * @param {string} userId - ID del usuario (UUID).
 * @param {object} datos - Datos a guardar (ej: {nombre: '...', rol: '...'})
 * @returns {Promise<boolean>}
 */
export const crearPerfilUsuario = async (userId, datos) => {
  try {
    // Usamos 'upsert' (Insertar o Actualizar) en Supabase para emular 'setDoc({merge: true})'
    const { error } = await supabase
      .from("usuarios")
      .upsert({
        id: userId,
        ...datos,
        rol: datos.rol || "cliente",
        fecha_creacion: new Date().toISOString(),  
      }, { onConflict: 'id', ignoreDuplicates: false });  

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error creando/actualizando perfil:", error);
    throw error;
  }
};

/**
 * Cambia el rol de un usuario.
 * @param {string} userId - ID del usuario.
 * @param {string} nuevoRol - Nuevo rol a asignar.
 * @returns {Promise<boolean>}
 */
export const cambiarRolUsuario = async (userId, nuevoRol) => {
  try {
    // Usamos .update() y .eq() para actualizar solo la fila con ese ID
    const { error } = await supabase
      .from("usuarios")
      .update({
        rol: nuevoRol,
        fecha_actualizacion: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error cambiando rol:", error);
    throw error;
  }
};