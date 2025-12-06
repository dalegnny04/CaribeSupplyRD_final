 import React, { useState } from "react"; // Agregamos useState
import { Link, useNavigate } from "react-router-dom"; // Agregamos useNavigate
import { useAuth } from "../../context/AuthContext";

const DashboardVendedor = () => {
  const { user, cambiarRol } = useAuth(); // Importamos cambiarRol
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleCambiarACliente = async () => {
    if (!window.confirm("¿Estás seguro? Perderás el acceso al panel de vendedor temporalmente.")) {
      return;
    }

    setLoading(true);
    try {
      // 1. Cambiamos el rol en Firebase y en el Contexto
      await cambiarRol(user.uid, "cliente");
      
      // 2. Redirigimos al Home porque ya no tiene permiso para estar aquí
      navigate("/");
    } catch (error) {
      console.error("Error al cambiar de rol:", error);
      alert("Hubo un error al intentar cambiar el rol.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Panel de Vendedor</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card: Gestión de Productos */}
        <Link
          to="/vendedor/productos"
          className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition"
        >
          <div className="text-blue-600 text-4xl mb-4">📦</div>
          <h2 className="text-xl font-bold mb-2">Mis Productos</h2>
          <p className="text-gray-600">
            Administra tu catálogo de productos
          </p>
        </Link>

        {/* Card: Ventas */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-green-600 text-4xl mb-4">💰</div>
          <h2 className="text-xl font-bold mb-2">Ventas</h2>
          <p className="text-gray-600">
            Próximamente: Estadísticas de ventas
          </p>
        </div>

        {/* Card: Perfil y Cambio de Rol */}
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <div>
            <div className="text-purple-600 text-4xl mb-4">👤</div>
            <h2 className="text-xl font-bold mb-2">Mi Perfil</h2>
            <p className="text-gray-600 text-sm mb-4">
              {user?.email}
            </p>
          </div>
          
          {/* Botón Nuevo: Cambiar a Cliente */}
          <button 
            onClick={handleCambiarACliente}
            disabled={loading}
            className="w-full mt-4 py-2 px-4 border border-purple-600 text-purple-600 rounded hover:bg-purple-50 transition text-sm font-semibold"
          >
            {loading ? "Cambiando..." : "🔄 Cambiar a vista de Cliente"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardVendedor;