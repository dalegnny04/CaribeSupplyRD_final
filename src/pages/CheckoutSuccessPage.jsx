import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

 const CheckoutSuccessPage = () => {
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    const id = "ORD-" + Math.floor(Math.random() * 900000 + 100000);
    setOrderId(id);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">

      {/* Tarjeta */}
      <div className="bg-white shadow-xl rounded-2xl p-10 max-w-lg w-full text-center border">

        {/* Icono */}
        <div className="w-20 h-20 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-5 shadow-md">
          <svg
            className="w-12 h-12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-green-700 mb-2">¡Compra Exitosa!</h1>

        <p className="text-gray-700 mb-4">
          Tu pedido ha sido procesado correctamente.
        </p>

        {/* ID de orden */}
        <div className="mt-4 bg-green-50 p-4 rounded-xl border text-center">
          <p className="text-sm text-gray-600">Código de Orden</p>
          <p className="text-xl font-bold text-green-700 mt-1">{orderId}</p>
        </div>

        <div className="mt-8 space-y-3">
          <Link
            to="/"
            className="block w-full bg-green-700 text-white py-3 rounded-xl font-semibold hover:bg-green-800 transition"
          >
            Ir al Inicio
          </Link>

          <Link
            to="/articulos"
            className="block w-full border border-green-700 text-green-700 py-3 rounded-xl font-semibold hover:bg-green-50 transition"
          >
            Seguir Comprando
          </Link>
        </div>

      </div>
    </div>
  );
};
export default CheckoutSuccessPage;
