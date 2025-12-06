 // src/services/Productos.js

import { createClient } from "@supabase/supabase-js";

// ⚠️ Reemplaza con tus variables de entorno REALES
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Obtiene productos de un vendedor específico filtrando por vendedorId (UID de Firebase)
 * @param {string} vendedorId El ID del usuario (UID de Firebase)
 */
export const obtenerProductosPorVendedor = async (vendedorId) => {
    // ⚠️ Importante: la tabla debe llamarse 'productos' y debe tener la columna 'vendedorId'
    const { data, error } = await supabase
        .from("productos")
        .select("*")
        .eq("vendedorId", vendedorId) // ⬅️ Filtra por el UID de Firebase
        .order("createdAt", { ascending: false });

    if (error) {
        console.error("Error Supabase (obtenerProductosPorVendedor):", error);
        throw error;
    }
    return data;
};

/**
 * Agrega un nuevo producto
 */
export const agregarProducto = async (productoData, vendedorId) => {
    const newProduct = {
        ...productoData,
        vendedorId: vendedorId, // ⬅️ Añade el UID de Firebase como vendedorId
        createdAt: new Date().toISOString(),
        // Nota: Supabase automáticamente usa el campo 'id' autoincremental si lo dejas fuera.
    };

    const { data, error } = await supabase
        .from("productos")
        .insert([newProduct])
        .select(); // Devuelve el registro insertado

    if (error) {
        console.error("Error Supabase (agregarProducto):", error);
        throw error;
    }
    return data[0];
};

/**
 * Actualiza un producto existente
 */
export const actualizarProducto = async (productoId, datosActualizados) => {
    // Nota: El filtro de seguridad (RLS) en Supabase debe prevenir que un vendedor actualice el producto de otro.
    const { data, error } = await supabase
        .from("productos")
        .update({
            ...datosActualizados,
            updatedAt: new Date().toISOString(),
        })
        .eq("id", productoId)
        .select();

    if (error) {
        console.error("Error Supabase (actualizarProducto):", error);
        throw error;
    }
    return data[0];
};

/**
 * Elimina un producto existente
 */
export const eliminarProducto = async (productoId) => {
    const { error } = await supabase
        .from("productos")
        .delete()
        .eq("id", productoId);

    if (error) {
        console.error("Error Supabase (eliminarProducto):", error);
        throw error;
    }
    return true;
};