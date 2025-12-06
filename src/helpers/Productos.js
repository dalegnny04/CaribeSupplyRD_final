 // helpers/Productos.js

// 1. ✅ IMPORTACIONES CORRECTAS PARA FIRESTORE Y STORAGE
import { db, storage } from '../firebase/Credenciales'; 
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, where } from 'firebase/firestore'; 
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Funciones de Storage
// Importa el catálogo estático. **Ajusta la ruta si es incorrecta**
import { allProductosDominicanos } from '../componentes/home/data/catalog.jsx'; 

const productosCollection = collection(db, "productos");

/**
 * Función auxiliar para subir la imagen a Firebase Storage.
 * @param {File} file - El archivo de imagen a subir.
 * @param {string} productName - Nombre del producto para generar una ruta única.
 * @returns {Promise<string>} La URL de descarga de la imagen.
 */
const uploadImage = async (file, productName) => {
    // Crea una referencia única en Storage, reemplazando espacios por guiones bajos
    const safeName = productName.replace(/\s/g, '_');
    const storageRef = ref(storage, `productos/${safeName}_${Date.now()}`);
    
    // Sube el archivo de imagen
    const snapshot = await uploadBytes(storageRef, file);
    
    // Obtiene la URL pública para guardarla en Firestore
    const url = await getDownloadURL(snapshot.ref);
    return url;
};

/**
 * Función para subir un nuevo producto a Firestore (PARA EL VENDEDOR) y manejar la imagen.
 * @param {object} productoData - Los datos del producto (nombre, precio, stock, etc.).
 * @param {File | null} imageFile - El archivo de imagen a subir (puede ser null).
 * @returns {Promise<string>} ID del nuevo documento.
 */
export const subirProducto = async (productoData, imageFile) => { 
    try {
        let imagenURL = null;

        if (imageFile) {
            // 1. Subir la imagen a Firebase Storage y obtener la URL
            const url = await uploadImage(imageFile, productoData.name || 'producto_sin_nombre');
            imagenURL = url;
        }

        // 2. Guardar los datos en Firestore
        const docRef = await addDoc(productosCollection, {
            ...productoData,
            imagenURL: imagenURL, // ✅ Añadir la URL obtenida
            fechaCreacion: serverTimestamp(), 
            activo: true
        });
        return docRef.id;
    } catch (error) {
        console.error("❌ Error al subir el producto y la imagen:", error);
        throw new Error(`No se pudo subir el producto: ${error.message}`); 
    }
};

// ==============================================================================
// LAS SIGUIENTES FUNCIONES NO NECESITAN CAMBIOS
// ==============================================================================

/**
 * Función para obtener productos subidos por un vendedor específico.
 * @param {string} vendedorId - ID del usuario vendedor.
 * @returns {Promise<Array>} Lista de productos del vendedor.
 */
export const obtenerProductosPorVendedor = async (vendedorId) => {
    try {
        // Consulta: productos del vendedor, ordenados por fecha de creación (más nuevos primero)
        const q = query(
            productosCollection, 
            where("vendedorId", "==", vendedorId), // Filtrar por el ID del vendedor
            orderBy("fechaCreacion", "desc")
        );
        const snapshot = await getDocs(q);
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));
    } catch (error) {
        console.error("❌ Error al obtener productos por vendedor:", error);
        return [];
    }
};

/**
 * Función que combina productos del catálogo estático con los subidos a Firestore.
 * Los productos de Firestore se priorizan y se añaden primero.
 * @returns {Promise<Array>} Lista combinada de productos.
 */
export const obtenerTodosLosProductos = async () => {
    try {
        // 1. Obtener productos de Firestore 
        const q = query(productosCollection, orderBy("fechaCreacion", "desc"));
        const snapshot = await getDocs(q);
        
        const productosDeFirestore = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            // Etiqueta para diferenciar los nuevos
            isNew: true 
        }));

        // 2. Combinar: Primero los nuevos de Firestore, luego los estáticos
        const productosCombinados = [...productosDeFirestore, ...allProductosDominicanos]; 
        
        return productosCombinados;
    } catch (error) {
        console.error("❌ Error al obtener productos combinados (Firestore):", error);
        // Si hay un error, al menos retornar el catálogo estático
        return allProductosDominicanos; 
    }
};