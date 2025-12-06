 import { createBrowserRouter } from "react-router-dom";
import RootLayout from "../layout/RootLayout";
import HomePage from "../pages/HomePage";
import ArticulosPage from "../pages/ArticulosPage";
import AboutPage from "../pages/AboutPage"; // Importado como AboutPage, pero la ruta será /nosotros
import CartPage from "../pages/CartPage";
import CheckoutPage from "../pages/CheckoutPage";
import CheckoutSuccessPage from "../pages/CheckoutSuccessPage";
import Login from "../pages/Login";
import GestionProductos from "../pages/vendedor/GestionProductos";
import DashboardVendedor from "../pages/vendedor/DashboardVendedor";
import ProtectedRoute from "../helpers/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      // Catálogo general: /articulos
      { path: "/articulos", element: <ArticulosPage /> },
      // 🟢 AÑADIDO: Catálogo alternativo: /productos para resolver el 404 reportado.
      { path: "/productos", element: <ArticulosPage /> }, 
      // Página Sobre Nosotros
      { path: "/nosotros", element: <AboutPage /> }, 
      { path: "/cart", element: <CartPage /> },
      { path: "/checkout", element: <CheckoutPage /> },
      { path: "/checkout-success", element: <CheckoutSuccessPage /> },
      { path: "/login", element: <Login /> },
      
      // Rutas de vendedor (protegidas)
      {
        path: "/vendedor",
        element: <ProtectedRoute rolesPermitidos={["vendedor", "admin"]} />,
        children: [
          // Ruta: /vendedor (Dashboard principal del vendedor)
          { path: "", element: <DashboardVendedor /> }, 
          // Ruta: /vendedor/productos (Gestión de productos)
          { path: "productos", element: <GestionProductos /> },
        ]
      },
    ]
  }
]);