 import React, { useState, useEffect, useCallback } from "react";
import { 
    getAuth, 
    onAuthStateChanged 
} from 'firebase/auth'; 
import { 
    auth as firebaseAuth 
} from '../../firebase/Credenciales'; 

// 🆕 1. IMPORTAR LAS FUNCIONES CRUD DE SUPABASE
import { 
    obtenerProductosPorVendedor, 
    agregarProducto, 
    actualizarProducto, 
    eliminarProducto 
} from '../../services/Productos'; // <--- ASEGÚRATE DE QUE LA RUTA ES CORRECTA

// ELIMINAR EL MOCK DE DATOS: let MOCK_PRODUCTS_STORE = [...] (Ya no es necesario)


// Componente de Confirmación Simple (sin cambios)
const ConfirmationModal = ({ isOpen, message, onConfirm, onCancel }) => {
    // ... (cuerpo sin cambios)
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 rounded-xl shadow-2xl max-w-sm w-full">
                <p className="text-lg font-semibold text-gray-800 mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
                    >
                        Confirmar Eliminación
                    </button>
                </div>
            </div>
        </div>
    );
};

// Componente helper para campos de formulario (sin cambios)
const FormField = ({ label, ...props }) => (
// ... (cuerpo sin cambios)
    <div>
        <label className="block text-sm font-semibold mb-2 text-gray-700">
            {label} {props.required && <span className="text-red-500">*</span>}
        </label>
        {props.type === 'textarea' ? (
            <textarea
                {...props}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 transition duration-150"
            />
        ) : (
            <input
                {...props}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 transition duration-150"
            />
        )}
    </div>
);


// Componente para mostrar la tarjeta de producto (sin cambios en la presentación)
const ProductCard = ({ producto, onEdit, onDelete }) => {
// ... (cuerpo sin cambios)
    const [imageError, setImageError] = useState(false);

    const ERROR_PLACEHOLDER_URL = "https://placehold.co/400x300/DC2626/FFFFFF?text=URL+INV%C3%81LIDA";
    const NO_IMAGE_PLACEHOLDER_URL = "https://placehold.co/400x300/F0F0F0/333333?text=Sin+Imagen";


    const handleError = (e) => {
        if (!imageError) {
            setImageError(true);
            e.target.onerror = null; 
            e.target.src = ERROR_PLACEHOLDER_URL;
        }
    };
    
    const imageSrc = imageError ? ERROR_PLACEHOLDER_URL : (producto.image || NO_IMAGE_PLACEHOLDER_URL);

    return (
        <div
            className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 flex flex-col"
        >
            <img
                src={imageSrc}
                alt={producto.name}
                className="w-full h-48 object-cover object-center"
                onError={handleError}
                onLoad={() => setImageError(false)} 
            />
            <div className="p-5 flex flex-col flex-grow">
                <h3 className="font-extrabold text-xl text-gray-800 mb-1 line-clamp-2">
                    {producto.name}
                </h3>
                <p className="text-gray-600 text-sm mb-3 font-medium">
                    Categoría: <span className="text-blue-600">{producto.category}</span>
                </p>
                <p className="text-gray-500 text-sm mb-4 line-clamp-3 flex-grow">
                    {producto.description || "Sin descripción."}
                </p>
                
                {imageError && producto.image && (
                    <p className="text-xs text-red-500 break-words mb-2">
                        URL ({producto.image.substring(0, 30)}...): Falló la carga.
                    </p>
                )}

                <div className="mt-auto">
                    <div className="flex justify-between items-center mb-4 border-t border-gray-100 pt-3">
                        <p className="text-2xl font-black text-green-700">
                            RD$ {producto.price ? producto.price.toFixed(2) : '0.00'}
                        </p>
                        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                            (producto.stock || 0) > 10 ? 'bg-green-100 text-green-700' :
                            (producto.stock || 0) > 0 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                            Stock: {producto.stock || 0}
                        </span>
                    </div>
                    
                    <div className="flex gap-3">
                        <button
                            onClick={() => onEdit(producto)}
                            className="flex-1 bg-blue-500 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-600 transition shadow-md"
                        >
                            ✏️ Editar
                        </button>
                        <button
                            onClick={() => onDelete(producto.id)}
                            className="flex-1 bg-red-500 text-white py-2.5 rounded-lg font-semibold hover:bg-red-600 transition shadow-md"
                        >
                            🗑️ Eliminar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


// Componente principal de Gestión de Productos
const GestionProductos = () => {
    // --- ESTADOS DE FIREBASE/AUTH (Simplificado) ---
    const [auth, setAuth] = useState(null); 
    const [userId, setUserId] = useState(null); // ESTE ES EL UID DE FIREBASE
    const [isAuthReady, setIsAuthReady] = useState(false);
    
    // --- ESTADOS DE LA APLICACIÓN ---
    const [productos, setProductos] = useState([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [productoEditando, setProductoEditando] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
    
    // Estado del modal de confirmación
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [idToDelete, setIdToDelete] = useState(null);
    
    // Formulario de producto
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        category: "",
        brand: "",
        image: "", 
        stock: "",
        variants: []
    });

    // --- CONFIGURACIÓN E INICIALIZACIÓN DE FIREBASE AUTH (Se mantiene) ---
    useEffect(() => {
        if (firebaseAuth) {
            setAuth(firebaseAuth);
            
            // Observador de estado de autenticación
            const unsubscribe = onAuthStateChanged(firebaseAuth, (currentUser) => {
                if (currentUser) {
                    setUserId(currentUser.uid); // Usamos el UID real de Firebase
                } else {
                    setUserId(null); 
                }
                setIsAuthReady(true);
            });

            return () => unsubscribe();
        } else {
            console.error("Error: Instancia de Firebase Auth no disponible. Verifique Credenciales.js");
            setIsAuthReady(false);
            setLoading(false);
        }
    }, []); 

    // 🆕 2. FUNCIÓN PARA CARGAR PRODUCTOS DESDE SUPABASE
    const fetchProducts = useCallback(async (vendedorId) => {
        if (!vendedorId) return;

        setLoading(true);
        try {
            // Llama a la función del servicio Supabase, pasando el UID de Firebase
            const data = await obtenerProductosPorVendedor(vendedorId);
            
            // Asegúrate de que los tipos sean correctos y se ordene
            const productsData = data.map(p => ({ 
                ...p, 
                price: parseFloat(p.price) || 0,
                stock: parseInt(p.stock) || 0,
                // Supabase puede devolver created_at como ISO string o timestamp
                createdAt: p.createdAt ? new Date(p.createdAt) : new Date(), 
            })).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));

            setProductos(productsData);
            setStatusMessage({ type: 'success', text: `Cargados ${productsData.length} productos.` });

        } catch (error) {
            console.error("Error al cargar productos desde Supabase:", error);
            setStatusMessage({ type: 'error', text: "Error al cargar los productos desde Supabase." });
        } finally {
            setLoading(false);
        }
    }, []); 

    // 🔄 Disparar la carga de productos al autenticarse
    useEffect(() => {
        if (isAuthReady && userId) {
            fetchProducts(userId);
        }
    }, [isAuthReady, userId, fetchProducts]); 


    // 🆕 3. FUNCIÓN PARA AGREGAR/ACTUALIZAR PRODUCTO (Supabase CRUD)
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!userId) {
            setStatusMessage({ type: 'error', text: "Usuario no autenticado." });
            return;
        }
        
        try {
            const imageURL = formData.image;
            
            // Datos listos para Supabase
            const productoData = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock) || 0,
                category: formData.category,
                brand: formData.brand,
                image: imageURL, 
                variants: formData.variants || [],
            };

            setLoading(true);
            let message = "";

            if (productoEditando) {
                // LLAMADA A LA FUNCIÓN DE ACTUALIZACIÓN DE SUPABASE
                await actualizarProducto(productoEditando.id, productoData);
                message = "Producto actualizado exitosamente en Supabase.";
            } else {
                // LLAMADA A LA FUNCIÓN DE AGREGAR DE SUPABASE (Pasando el UID de Firebase)
                await agregarProducto(productoData, userId);
                message = "Producto agregado exitosamente a Supabase.";
            }

            // Recargar la lista de productos para ver el cambio
            await fetchProducts(userId); 
            
            setLoading(false);
            setStatusMessage({ type: 'success', text: message });
            handleCancelar();
            
        } catch (error) {
            console.error("Error guardando producto en Supabase:", error);
            const friendlyError = error.message.includes('permission denied') 
                                ? "Error de permiso. Verifica la configuración de RLS en Supabase." 
                                : `Error: ${error.message}`;
            setLoading(false);
            setStatusMessage({ type: 'error', text: `Error al guardar el producto: ${friendlyError}` });
        }
    };


    // 🆕 4. FUNCIÓN PARA ELIMINAR PRODUCTO (Supabase CRUD)
    const confirmarEliminar = async () => {
        setShowConfirmModal(false);
        if (!idToDelete) return;

        try {
            setLoading(true);
            
            // LLAMADA A LA FUNCIÓN DE ELIMINACIÓN DE SUPABASE
            await eliminarProducto(idToDelete);

            // Recargar la lista de productos para ver el cambio
            await fetchProducts(userId);
            
            setLoading(false);
            setStatusMessage({ type: 'success', text: "Producto eliminado exitosamente de Supabase." });
            
        } catch (error) {
            console.error("Error eliminando producto de Supabase:", error);
            const friendlyError = error.message.includes('permission denied') 
                                ? "Error de permiso. Verifica la configuración de RLS en Supabase." 
                                : `Error: ${error.message}`;
            setLoading(false);
            setStatusMessage({ type: 'error', text: `Error al eliminar el producto: ${friendlyError}` });
        } finally {
            setIdToDelete(null);
        }
    };
    
    // --- MANEJADORES DE ESTADO LOCAL (Adaptados - sin cambios significativos) ---

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEditar = (producto) => {
        setProductoEditando(producto);
        setFormData({
            name: producto.name,
            description: producto.description || "",
            price: producto.price.toString(),
            category: producto.category || "",
            brand: producto.brand || "",
            image: producto.image || "", 
            stock: producto.stock?.toString() || "0",
            variants: producto.variants || []
        });
        setMostrarFormulario(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEliminar = (productoId) => {
        setIdToDelete(productoId);
        setShowConfirmModal(true);
    };

    const cancelarEliminar = () => {
        setShowConfirmModal(false);
        setIdToDelete(null);
    };
    
    const handleCancelar = () => {
        setMostrarFormulario(false);
        setProductoEditando(null);
        setFormData({
            name: "",
            description: "",
            price: "",
            category: "",
            brand: "",
            image: "",
            stock: "",
            variants: []
        });
    };


    if (loading && !isAuthReady) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <p className="text-xl font-medium text-gray-600">
                    <span className="animate-spin inline-block mr-2 text-blue-600">⚙️</span>
                    Cargando autenticación...
                </p>
            </div>
        );
    }
    
    if (!userId) {
          return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center p-8 border border-red-300 bg-red-50 rounded-lg">
                    <p className="text-2xl font-bold text-red-700 mb-4">Acceso Denegado 🔒</p>
                    <p className="text-lg text-gray-600">
                        Debes iniciar sesión para gestionar tus productos.
                    </p>
                </div>
            </div>
        );
    }


    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            
            <h1 className="text-4xl font-extrabold text-gray-800 mb-10 border-b-4 border-blue-500 pb-2">
                Panel de Gestión de Productos
            </h1>
            <p className="text-sm text-gray-500 mb-6">
                ID de Vendedor: <span className="font-mono text-xs text-blue-700 bg-blue-100 p-1 rounded">{userId}</span>
            </p>

            {/* Mensajes de Estado */}
            {statusMessage.text && (
                <div 
                    className={`p-4 rounded-lg mb-6 shadow-md transition-all duration-300 ${
                        statusMessage.type === 'success' 
                            ? 'bg-green-100 border border-green-400 text-green-700'
                            : statusMessage.type === 'error'
                            ? 'bg-red-100 border border-red-400 text-red-700'
                            : 'bg-blue-100 border border-blue-400 text-blue-700'
                    }`}
                    role="alert"
                >
                    <p className="font-medium">{statusMessage.text}</p>
                </div>
            )}

            {/* BOTÓN PARA ABRIR FORMULARIO */}
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-gray-700">Mis Productos ({productos.length})</h2>
                {!mostrarFormulario && (
                    <button
                        onClick={() => setMostrarFormulario(true)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-xl shadow-lg hover:bg-blue-700 transition transform hover:scale-105"
                    >
                        <span className="text-xl mr-2">+</span> Agregar Producto
                    </button>
                )}
            </div>

            {/* FORMULARIO */}
            {mostrarFormulario && (
                <div className="bg-white p-8 rounded-2xl shadow-xl mb-12 border-t-4 border-blue-500">
                    <h2 className="text-3xl font-extrabold mb-6 text-gray-800">
                        {productoEditando ? "Editar Producto" : "Nuevo Producto"}
                    </h2>
                    
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* Nombre (sin cambios) */}
                            <FormField 
                                label="Nombre del Producto" 
                                type="text" 
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Ej: Ron Añejo Brugal"
                            />

                            {/* Precio (sin cambios) */}
                            <FormField 
                                label="Precio (RD$)" 
                                type="number" 
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                            />

                            {/* Categoría (sin cambios) */}
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">
                                    Categoría *
                                </label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 transition duration-150 appearance-none"
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Bebidas">Bebidas</option>
                                    <option value="Dulces">Dulces</option>
                                    <option value="Artesanía">Artesanía</option>
                                    <option value="Tabaco">Tabaco</option>
                                    <option value="Otros">Otros</option>
                                </select>
                            </div>

                            {/* Marca (sin cambios) */}
                            <FormField 
                                label="Marca" 
                                type="text" 
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                placeholder="Ej: Brugal, Industrias Banilejas"
                            />

                            {/* Stock (sin cambios) */}
                            <FormField 
                                label="Stock Disponible" 
                                type="number" 
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                min="0"
                                placeholder="0"
                            />

                            {/* CAMPO DE IMAGEN (SOLO URL) */}
                            <FormField 
                                label="URL de la Imagen del Producto" 
                                type="url" 
                                name="image"
                                value={formData.image}
                                onChange={handleChange}
                                placeholder="Ej: https://i.imgur.com/imagen.jpg"
                            />

                        </div>

                        {/* Descripción (sin cambios) */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Descripción
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 transition duration-150"
                                placeholder="Describe tu producto, características principales, materiales, etc."
                            />
                        </div>
                        
                        {/* 🆕 Vista Previa de Imagen (Solo URL Existente) */}
                        {formData.image && (
                            <div className="mt-4 p-5 bg-gray-50 border border-gray-200 rounded-lg">
                                <h3 className="text-lg font-semibold mb-3 text-gray-700">Vista Previa</h3>
                                <div className="flex items-center justify-center">
                                    <img
                                        src={formData.image}
                                        alt="Vista previa"
                                        className="max-h-48 object-contain rounded-md shadow-lg border border-gray-300"
                                        onError={(e) => { 
                                            e.target.onerror = null; 
                                            e.target.src = "https://placehold.co/400x300/DC2626/FFFFFF?text=URL+INV%C3%81LIDA";
                                        }}
                                    />
                                </div>
                            </div>
                        )}


                        {/* Botones */}
                        <div className="flex gap-4 pt-4 justify-end">
                            <button
                                type="button"
                                onClick={handleCancelar}
                                className="px-6 py-2.5 text-lg font-semibold text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-100 transition shadow-md"
                                disabled={loading}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="px-8 py-2.5 text-lg font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 transition shadow-lg transform hover:scale-[1.01]"
                                disabled={loading}
                            >
                                {loading ? "Guardando..." : (productoEditando ? "Actualizar Producto" : "Guardar Producto")}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* LISTA DE PRODUCTOS (sin cambios) */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
                
                {(loading && productos.length === 0) ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-dashed border-2 border-gray-300">
                        <p className="text-xl text-gray-500 font-medium">
                            Cargando datos de Supabase...
                        </p>
                    </div>
                ) : productos.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-dashed border-2 border-gray-300">
                        <p className="text-xl text-gray-500 font-medium">
                            📦 No tienes productos registrados.
                        </p>
                        <p className="text-md text-gray-400 mt-2">
                            Haz clic en "Agregar Producto" para empezar a vender.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {productos.map((producto) => (
                            <ProductCard 
                                key={producto.id}
                                producto={producto}
                                onEdit={handleEditar}
                                onDelete={handleEliminar}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Modal de Confirmación (sin cambios) */}
            <ConfirmationModal
                isOpen={showConfirmModal}
                message="¿Estás seguro de que quieres eliminar este producto? Esta acción es irreversible."
                onConfirm={confirmarEliminar}
                onCancel={cancelarEliminar}
            />
        </div>
    );
};

export default GestionProductos;