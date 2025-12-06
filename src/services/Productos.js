  
import { supabase } from '../supabase/Credenciales.js'; 
import { allProductosDominicanos } from '../componentes/home/data/catalog.jsx'; 

const PRODUCTOS_TABLE = "producto";
const BUCKET_NAME = "productos"; 

 
const uploadImage = async (file, vendedorId, productName) => {
    try {
        const safeName = productName.replace(/\s/g, '_');
        const filePath = `products/${vendedorId}/${Date.now()}_${safeName}`;

        const { error: uploadError } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file.type
            });

        if (uploadError) {
            console.error("❌ Error en la subida a Supabase Storage:", uploadError);
            throw uploadError;
        }

        const { data: publicURLData } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(filePath);

        console.log("✅ Imagen subida exitosamente:", publicURLData.publicUrl);
        return publicURLData.publicUrl;
    } catch (error) {
        console.error("❌ Error completo en uploadImage:", error);
        throw error;
    }
};


/**
 * Función para agregar un nuevo producto
 */
export const agregarProducto = async (productoData, vendedorId) => { 
    try {
        console.log("🔍 === INICIANDO agregarProducto ===");
        console.log("📋 vendedorId recibido:", vendedorId);
        console.log("📋 productoData recibido:", productoData);

        if (!vendedorId) {
            throw new Error("vendedorId es requerido");
        }

        const { imageFile, ...dataToInsert } = productoData;
        let imagenURL = dataToInsert.image; 

        // Subir imagen si hay un archivo nuevo
        if (imageFile) {
            console.log("📸 Detectado archivo de imagen, subiendo...");
            imagenURL = await uploadImage(imageFile, vendedorId, dataToInsert.name || 'producto_sin_nombre');
        }
        
         
        const objetoAInsertar = {
            nombre: dataToInsert.name,
            descripcion: dataToInsert.description,
            precio: parseFloat(dataToInsert.price),
            stock: parseInt(dataToInsert.stock) || 0,
            urlimagen: imagenURL || '',
            vendedorid: vendedorId,
            activo: true,
        };

        console.log("📦 Objeto final a insertar:", objetoAInsertar);
        
        const { data, error } = await supabase
            .from(PRODUCTOS_TABLE)
            .insert(objetoAInsertar)
            .select('id') 
            .single();

        if (error) {
            console.error("❌ Error de Supabase:", {
                message: error.message,
                details: error.details,
                hint: error.hint,
                code: error.code
            });
            throw error;
        }
        
        console.log("✅ Producto insertado exitosamente con ID:", data.id);
        return data.id; 
    } catch (error) {
        console.error("❌ ERROR COMPLETO en agregarProducto:", error);
        throw new Error(`No se pudo agregar el producto: ${error.message}`); 
    }
};

/**
 * Función para obtener productos por vendedor
 */
export const obtenerProductosPorVendedor = async (vendedorId) => {
    try {
        console.log("🔍 Obteniendo productos para vendedorId:", vendedorId);

        const { data, error } = await supabase
            .from(PRODUCTOS_TABLE)
            .select('*')
            .eq("vendedorid", vendedorId)
            .order("created_at", { ascending: false }); 

        if (error) {
            console.error("❌ Error al obtener productos:", error);
            throw error;
        }
        
        console.log(`✅ Se obtuvieron ${data.length} productos`);

        // Mapear a los nombres que usa el frontend
        return data.map(p => ({
            ...p,
            id: p.id,
            name: p.nombre,
            description: p.descripcion,
            price: p.precio,
            image: p.urlimagen,
            imagenURL: p.urlimagen,   
            category: p.category || 'Sin categoría',
            brand: p.brand || 'Sin marca',
            fechaCreacion: p.created_at
        }));
    } catch (error) {
        console.error("❌ Error al obtener productos por vendedor:", error);
        return [];
    }
};

/**
 * Función para obtener todos los productos
 */
export const obtenerTodosLosProductos = async () => {
    try {
        console.log("🔍 Obteniendo todos los productos...");

        const { data: productosDeSupabase, error } = await supabase
            .from(PRODUCTOS_TABLE)
            .select('*')
            .eq('activo', true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const productosDeDB = productosDeSupabase.map(doc => ({
            id: doc.id,
            name: doc.nombre,
            description: doc.descripcion,
            price: doc.precio,
            image: doc.urlimagen,
            imagenURL: doc.urlimagen,  
            stock: doc.stock,
            category: doc.category || 'Sin categoría',
            brand: doc.brand || 'Sin marca',
            isNew: true 
        }));

        const productosCombinados = [...productosDeDB, ...allProductosDominicanos]; 
        
        console.log(`✅ Total productos: ${productosCombinados.length}`);
        
        return productosCombinados;
    } catch (error) {
        console.error("❌ Error al obtener productos combinados:", error);
        return allProductosDominicanos; 
    }
};

/**
 * Función para actualizar un producto
 */
export const actualizarProducto = async (productoId, productoData) => {
    try {
        console.log("🔍 Actualizando producto ID:", productoId);

        const { imageFile, ...dataToUpdate } = productoData;
        let imagenURL = dataToUpdate.image;

        // Si hay un nuevo archivo de imagen
        if (imageFile) {
            console.log("📸 Nueva imagen detectada, subiendo...");
            
            const { data: productoActual, error: fetchError } = await supabase
                .from(PRODUCTOS_TABLE)
                .select('vendedorid')
                .eq('id', productoId)
                .single();

            if (fetchError) throw fetchError;

            imagenURL = await uploadImage(imageFile, productoActual.vendedorid, dataToUpdate.name || 'producto');
        }

        const objetoActualizar = {
            nombre: dataToUpdate.name,
            descripcion: dataToUpdate.description,
            precio: parseFloat(dataToUpdate.price),
            stock: parseInt(dataToUpdate.stock) || 0,
            urlimagen: imagenURL,
        };

        console.log("📦 Datos a actualizar:", objetoActualizar);

        const { error } = await supabase
            .from(PRODUCTOS_TABLE)
            .update(objetoActualizar)
            .eq('id', productoId);

        if (error) {
            console.error("❌ Error al actualizar:", error);
            throw error;
        }

        console.log("✅ Producto actualizado exitosamente");
        return true;
    } catch (error) {
        console.error("❌ Error completo al actualizar el producto:", error);
        throw new Error(`No se pudo actualizar el producto: ${error.message}`); 
    }
};

/**
 * Función para eliminar un producto
 */
export const eliminarProducto = async (productoId) => {
    try {
        console.log("🔍 Eliminando producto ID:", productoId);

        const { error } = await supabase
            .from(PRODUCTOS_TABLE)
            .delete()
            .eq('id', productoId);

        if (error) {
            console.error("❌ Error al eliminar:", error);
            throw error;
        }

        console.log("✅ Producto eliminado exitosamente");
        return true;
    } catch (error) {
        console.error("❌ Error completo al eliminar el producto:", error);
        throw new Error(`No se pudo eliminar el producto: ${error.message}`); 
    }
};