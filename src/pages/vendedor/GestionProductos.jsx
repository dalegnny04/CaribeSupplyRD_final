 import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext"; 

// 1. IMPORTAR LAS FUNCIONES CRUD DE SUPABASE
import { 
    obtenerProductosPorVendedor, 
    agregarProducto, 
    actualizarProducto, 
    eliminarProducto 
} from '../../services/Productos'; 


// ---------------------------------------------------------
// ⚠️ COMPONENTES AUXILIARES (DEBEN EXISTIR EN TU CÓDIGO)
// ---------------------------------------------------------

// Placeholder para un campo de formulario reutilizable
const FormField = ({ label, name, type = "text", value, onChange, required, children }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {type === "textarea" ? (
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                rows="3"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500"
            />
        ) : type === "select" ? (
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500"
            >
                {children}
            </select>
        ) : (
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500"
            />
        )}
    </div>
);

// Placeholder para la tarjeta de producto
const ProductCard = ({ producto, onEdit, onDelete }) => (
    <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-100">
        <img 
            src={producto.image || 'placeholder.jpg'} 
            alt={producto.name} 
            className="w-full h-32 object-cover rounded-md mb-3" 
        />
        <h3 className="text-lg font-bold text-gray-800 truncate">{producto.name}</h3>
        <p className="text-xl font-extrabold text-cyan-600 mb-2">${producto.price.toFixed(2)}</p>
        <div className="flex justify-end gap-2 mt-4">
            <button 
                onClick={() => onEdit(producto)} 
                className="text-sm bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
            >
                Editar
            </button>
            <button 
                onClick={() => onDelete(producto.id)} 
                className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
            >
                Eliminar
            </button>
        </div>
    </div>
);

// Placeholder para el modal de confirmación
const ConfirmationModal = ({ isOpen, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 rounded-xl shadow-2xl max-w-sm w-full">
                <p className="text-lg font-semibold text-gray-800 mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-semibold text-gray-600 border rounded hover:bg-gray-100">
                        Cancelar
                    </button>
                    <button onClick={onConfirm} className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded hover:bg-red-700">
                        Confirmar
                    </button>
                </div>
            </div>
        </div>
    );
};


// ---------------------------------------------------------
// Componente principal de Gestión de Productos
// ---------------------------------------------------------
const GestionProductos = () => {
    // --- ESTADOS Y HOOKS ---
    const { user, loading: authLoading } = useAuth(); 
    const userId = user?.id; // 🟢 Usar user.id de Supabase
    
    // --- ESTADOS DE LA APLICACIÓN ---
    const [productos, setProductos] = useState([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [productoEditando, setProductoEditando] = useState(null);
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
    
    // Estados del Modal de Confirmación
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [idToDelete, setIdToDelete] = useState(null);

    // Estado del Formulario
    const initialFormData = {
        name: "",
        description: "",
        price: 0, // Cambiado a 0 para mejor manejo
        category: "",
        brand: "",
        image: "", 
        imageFile: null, // Para manejar la subida de archivos
        stock: 0, // Cambiado a 0
        variants: []
    };
    const [formData, setFormData] = useState(initialFormData);


    // ---------------------------------------------------------
    // --- MANEJADORES DE ESTADO LOCAL ---
    // ---------------------------------------------------------

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        if (type === 'file') {
            setFormData(prev => ({
                ...prev,
                imageFile: files[0],
                 
                image: '' 
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleAgregarProducto = () => {
        setProductoEditando(null);
        setFormData(initialFormData);
        setMostrarFormulario(true); 
        setStatusMessage({ type: '', text: '' });
    };

    const handleEditar = (producto) => {
        setProductoEditando(producto);
        setFormData({
            name: producto.name || '',
            description: producto.description || '',
            price: producto.price || 0,
            category: producto.category || '',
            brand: producto.brand || '',
            image: producto.image || '',
            imageFile: null,
            stock: producto.stock || 0,
            variants: producto.variants || [],
        });
        setMostrarFormulario(true); 
    };

    const handleCancelar = () => {
        setMostrarFormulario(false);
        setProductoEditando(null);
        setFormData(initialFormData);
    };

    const handleEliminar = (productoId) => {
        setIdToDelete(productoId);
        setShowConfirmModal(true);
    };

    const cancelarEliminar = () => {
        setIdToDelete(null);
        setShowConfirmModal(false);
    };


    // ---------------------------------------------------------
    // --- LÓGICA DE DATOS (CRUD Supabase) ---
    // ---------------------------------------------------------

     
    const fetchProducts = useCallback(async (vendedorId) => {
        if (!vendedorId) return;

        setLoading(true);
        try {
            const data = await obtenerProductosPorVendedor(vendedorId);
            
            const productsData = data.map(p => ({ 
                ...p, 
                price: parseFloat(p.price) || 0,
                stock: parseInt(p.stock) || 0,
                createdAt: p.created_at ? new Date(p.created_at) : new Date(), 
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

    // Disparar la carga de productos al autenticarse
    useEffect(() => {
        if (!authLoading && userId) {
            fetchProducts(userId);
        } else if (!authLoading && !userId) {
             setProductos([]); 
        }
    }, [authLoading, userId, fetchProducts]); 


    // FUNCIÓN PARA AGREGAR/ACTUALIZAR PRODUCTO (Supabase CRUD)
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!userId) {
            setStatusMessage({ type: 'error', text: "Usuario no autenticado." });
            return;
        }
        
        try {
            // Asegúrate de que los datos numéricos son correctos antes de enviar
            const productDataToSend = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock) || 0,
                category: formData.category,
                brand: formData.brand,
                image: formData.image, 
                imageFile: formData.imageFile,  
                variants: formData.variants || [],
            };

            setLoading(true);
            let message = "";

            if (productoEditando) {
                
                await actualizarProducto(productoEditando.id, productDataToSend);
                message = "Producto actualizado exitosamente en Supabase.";
            } else {
                 
                await agregarProducto(productDataToSend, userId);
                message = "Producto agregado exitosamente a Supabase.";
            }

            await fetchProducts(userId); 
            
            setLoading(false);
            setStatusMessage({ type: 'success', text: message });
            handleCancelar();
            
        } catch (error) {
            console.error("Error guardando producto en Supabase:", error);
            const friendlyError = error.message?.includes('permission denied') 
                                 ? "Error de permiso. Verifica la configuración de RLS." 
                                 : `Error: ${error.message}`;
            setLoading(false);
            setStatusMessage({ type: 'error', text: `Error al guardar el producto: ${friendlyError}` });
        }
    };


    // FUNCIÓN PARA ELIMINAR PRODUCTO (Supabase CRUD)
    const confirmarEliminar = async () => {
        setShowConfirmModal(false);
        if (!idToDelete) return;

        try {
            setLoading(true);
            
            await eliminarProducto(idToDelete);

            await fetchProducts(userId);
            
            setLoading(false);
            setStatusMessage({ type: 'success', text: "Producto eliminado exitosamente de Supabase." });
            
        } catch (error) {
            console.error("Error eliminando producto de Supabase:", error);
            const friendlyError = error.message?.includes('permission denied') 
                                 ? "Error de permiso. Verifica la configuración de RLS." 
                                 : `Error: ${error.message}`;
            setLoading(false);
            setStatusMessage({ type: 'error', text: `Error al eliminar el producto: ${friendlyError}` });
        } finally {
            setIdToDelete(null);
        }
    };
    
    // ---------------------------------------------------------
    // --- RENDERIZADO CONDICIONAL ---
    // ---------------------------------------------------------

    if (authLoading) {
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
                        Debes iniciar sesión como vendedor para gestionar tus productos.
                    </p>
                </div>
            </div>
        );
    }
 
    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-extrabold text-cyan-700 mb-6 border-b pb-2">
                Gestión de Productos
            </h1>

            {/* 1. Botón de Agregar Producto y Mensajes de Estado */}
            <div className="flex justify-between items-center mb-6">
                <button
                    onClick={mostrarFormulario ? handleCancelar : handleAgregarProducto} 
                    className={`px-5 py-2 rounded-lg font-semibold transition duration-300 shadow-md ${
                        mostrarFormulario 
                            ? 'bg-gray-500 text-white hover:bg-gray-600' 
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                >
                    {mostrarFormulario ? '❌ Ocultar Formulario' : '➕ Agregar Producto'}
                </button>
                {statusMessage.text && (
                    <p className={`text-sm font-medium p-2 rounded-lg ${
                        statusMessage.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                        {statusMessage.text}
                    </p>
                )}
            </div>

            {/* 2. Formulario de Agregar/Editar (Se despliega si 'mostrarFormulario' es true) */}
            {mostrarFormulario && (
                <div className="mb-8 p-6 bg-white shadow-xl rounded-lg border border-gray-100">
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">
                        {productoEditando ? 'Editar Producto' : 'Nuevo Producto'}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        
                        <FormField
                            label="Nombre del Producto"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                        <FormField
                            label="Descripción"
                            name="description"
                            type="textarea"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                                label="Precio ($)"
                                name="price"
                                type="number"
                                value={formData.price}
                                onChange={handleChange}
                                required
                            />
                            <FormField
                                label="Stock"
                                name="stock"
                                type="number"
                                value={formData.stock}
                                onChange={handleChange}
                                required
                            />
                            <FormField
                                label="Categoría"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                label="Marca"
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                required
                            />
                            <FormField
                                label="Subir Nueva Imagen"
                                name="imageFile"
                                type="file"
                                onChange={handleChange}
                                required={!productoEditando && !formData.image} 
                            />
                        </div>
                        
                        {(formData.image || formData.imageFile) && (
                            <div className="flex items-center gap-4">
                                <p className="text-sm font-medium text-gray-700">Imagen Actual:</p>
                                <img 
                                    src={formData.image || URL.createObjectURL(formData.imageFile)} 
                                    alt="Vista previa" 
                                    className="h-16 w-16 object-cover rounded-md border" 
                                />
                                {formData.image && <span className="text-xs text-gray-500">(URL de la DB)</span>}
                            </div>
                        )}

                        <div className="flex gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`px-6 py-2 rounded-lg text-white font-semibold transition ${
                                    loading ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'
                                }`}
                            >
                                {loading ? "Guardando..." : (productoEditando ? "Actualizar Producto" : "Guardar Producto")}
                            </button>
                            <button
                                type="button"
                                onClick={handleCancelar}
                                className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* 3. Listado de Productos (Grid) */}
            <h2 className="text-2xl font-bold text-gray-700 mb-4">
                {mostrarFormulario ? 'Listado de Productos' : `Productos Registrados (${productos.length})`}
            </h2>
            
            {loading ? (
                <p className="text-center text-lg text-gray-500">Cargando productos...</p>
            ) : productos.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-dashed border-2 border-gray-300">
                    <p className="text-xl text-gray-500 font-medium">📦 No tienes productos registrados.</p>
                    <p className="text-md text-gray-400 mt-2">Haz clic en "Agregar Producto" para empezar a vender.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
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

            {/* 4. Modal de Confirmación */}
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