 import React, { useState, useEffect } from "react";
import { ProductGrid } from "../componentes/home/ProductGrid";
import { obtenerTodosLosProductos } from "../services/Productos";

export const ArticulosPage = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        setLoading(true);
        const todosLosProductos = await obtenerTodosLosProductos();
        setProductos(todosLosProductos);
      } catch (error) {
        console.error("Error cargando productos:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarProductos();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-xl">Cargando catálogo...</p>
      </div>
    );
  }

  return (
    <div className="py-16">
      <ProductGrid
        title="Todos los Productos"
        products={productos}
      />
    </div>
  );
};

export default ArticulosPage; // 🟢 Asegúrate de tener esto
 