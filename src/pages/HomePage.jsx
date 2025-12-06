 import React, { useState, useEffect } from "react";
import { FeatureGrip } from "../componentes/home/FeatureGrip";
import { Brands } from "../componentes/home/Brands";
import { ProductGrid } from "../componentes/home/ProductGrid";
import { obtenerTodosLosProductos } from "../services/Productos";
import { prepareProducts } from "../helpers";

export const HomePage = () => {
    const [productosRecientes, setProductosRecientes] = useState([]);
    const [productosDestacados, setProductosDestacados] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const cargarProductos = async () => {
            try {
                setLoading(true);
                const todosLosProductos = await obtenerTodosLosProductos();
                const productosPreparados = prepareProducts(todosLosProductos);
                
                setProductosRecientes(productosPreparados.slice(-3));
                setProductosDestacados(productosPreparados.slice(0, 3));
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
                <p className="text-xl">Cargando productos...</p>
            </div>
        );
    }

    return (
        <div>
            <FeatureGrip />
            <ProductGrid
                title="Productos Recientes"
                products={productosRecientes}
                gridCols={3}
            />
            <ProductGrid
                title="Productos Destacados"
                products={productosDestacados}
                gridCols={3}
            />
            <Brands />
        </div>
    );
};

export default HomePage; // 🟢 Asegúrate de tener esto