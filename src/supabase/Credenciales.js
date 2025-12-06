// src/supabase/Credenciales.js
import { createClient } from "@supabase/supabase-js";

// ⚠️ REEMPLAZA ESTO CON TUS PROPIAS CLAVES DE SUPABASE
const supabaseUrl = " https://diaiathlerbzkdrsnyao.supabase.co "; 
const supabaseAnonKey = " eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYWlhdGhsZXJiemtkcnNueWFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NzI0NjEsImV4cCI6MjA4MDU0ODQ2MX0.5u5gWgXC1vUJCNuufI0KqbXdxXPGhBAFN8VXRXc4v-M";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- Funciones de Autenticación ---

export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data.user;
};

export const registerUser = async (email, password, datosAdicionales = {}) => {
  // AQUÍ ESTÁ EL TRUCO DE LA OPCIÓN B:
  // Pasamos 'nombre' y 'rol' dentro de 'options.data'.
  // El Trigger SQL que creaste leerá estos datos y los moverá a la tabla 'usuarios'.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nombre: datosAdicionales.nombre,
        rol: datosAdicionales.rol || "cliente", // Si no hay rol, default a cliente
      },
    },
  });

  if (error) throw error;
  return data.user;
};

export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

// --- Funciones de Base de Datos ---

export const getRoleFromDatabase = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("usuarios") // Tu tabla pública
      .select("rol")
      .eq("id", userId)
      .single();

    if (error) return "cliente"; // Si falla, asumimos cliente por seguridad
    return data?.rol || "cliente";
  } catch (error) {
    console.error("Error obteniendo rol:", error);
    return "cliente";
  }
};