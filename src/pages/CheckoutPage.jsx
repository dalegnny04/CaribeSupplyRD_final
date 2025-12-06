import { useState, useEffect } from "react";
import { useCart } from "/src/context/cartcontext.jsx";
import { useNavigate } from "react-router-dom";

 const CheckoutPage = () => {
  const { cart, total } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    direccion: "",
    provincia: "",
  });

  const [errors, setErrors] = useState({});
  const [procesando, setProcesando] = useState(false);
  const [usdRate, setUsdRate] = useState(null);

  // === OBTENER LA TASA DE USD → DOP ===
  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await fetch("https://api.exchangerate-api.com/v4/latest/USD");
        const data = await res.json();
        setUsdRate(data.rates.DOP);
      } catch (error) {
        setUsdRate(59);
      }
    };
    fetchRate();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    let errors = {};
    if (!form.nombre.trim()) errors.nombre = "El nombre es obligatorio";
    if (!form.correo.includes("@")) errors.correo = "Correo no válido";
    if (form.telefono.length < 10) errors.telefono = "Teléfono no válido";
    if (!form.direccion.trim()) errors.direccion = "La dirección es obligatoria";
    if (!form.provincia.trim()) errors.provincia = "Seleccione una provincia";
    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setProcesando(true);
    setTimeout(() => {
      localStorage.removeItem("cart");
      navigate("/checkout/success");
    }, 1400);
  };

  // === CALCULOS ===
  const itbis = total * 0.18;
  const totalFinalDOP = total + itbis; // Tus precios están en DOP

  // Conversión correcta → DOP → USD
  // USD = DOP / tasa
  const totalFinalUSD = usdRate ? totalFinalDOP / usdRate : null;

  return (
    <div className="w-full pb-20">

      {/* HERO EXACTO AL DE INICIO */}
      <div className="relative w-full h-[420px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=1950&q=80"
          className="absolute inset-0 w-full h-full object-cover"
          alt="Productos Dominicanos"
        />

        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center px-4">
          <h1 className="text-white text-5xl font-bold text-center drop-shadow-lg">
            Finalizar Compra
          </h1>
          <p className="text-white text-lg mt-3 text-center drop-shadow">
            Completa tu compra de manera segura y rápida
          </p>
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="max-w-5xl mx-auto p-5 mt-10">

        {/* === RESUMEN DEL PEDIDO === */}
        <div className="bg-white shadow-lg border p-8 rounded-2xl mb-12">
          <h3 className="text-2xl font-semibold mb-6 text-gray-800 text-center">
            Resumen del Pedido
          </h3>

          {cart.length === 0 ? (
            <p className="text-center text-gray-500 mb-6">Tu carrito está vacío.</p>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex justify-between py-3 border-b"
              >
                {/* 🔥 FIX: mostrar correctamente el nombre del producto */}
                <span>{item.title || item.name}</span>

                <span className="font-semibold">
                  RD${(item.price * (item.quantity || 1)).toFixed(2)}
                </span>
              </div>
            ))
          )}

          {/* TOTALES */}
          <div className="text-right mt-4 space-y-1">
            <p>Subtotal: RD${total.toFixed(2)}</p>
            <p>ITBIS (18%): RD${itbis.toFixed(2)}</p>

            <p className="text-xl font-bold">
              Total en DOP: RD${totalFinalDOP.toFixed(2)}
            </p>

            {/* === CONVERSIÓN USD === */}
            <div className="mt-4 p-4 bg-gray-50 border rounded-lg">
              <p className="text-sm text-gray-600">Tasa DOP → USD:</p>

              <p className="font-semibold text-gray-800">
                {usdRate ? `1 USD = ${usdRate} DOP` : "Cargando..."}
              </p>


              {usdRate && (
                <p className="text-lg font-bold text-green-700 mt-2">
                  Total en USD: ${totalFinalUSD.toFixed(2)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* === FORMULARIO === */}
        <div className="bg-white shadow-lg border p-8 rounded-2xl">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            Información de Envío
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="font-medium">Nombre completo</label>
              <input
                className="w-full p-3 mt-1 border rounded-lg"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
              />
              {errors.nombre && (
                <p className="text-red-500 text-sm">{errors.nombre}</p>
              )}
            </div>

            <div>
              <label className="font-medium">Correo electrónico</label>
              <input
                type="email"
                className="w-full p-3 mt-1 border rounded-lg"
                name="correo"
                value={form.correo}
                onChange={handleChange}
              />
              {errors.correo && (
                <p className="text-red-500 text-sm">{errors.correo}</p>
              )}
            </div>

            <div>
              <label className="font-medium">Teléfono</label>
              <input
                className="w-full p-3 mt-1 border rounded-lg"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
              />
              {errors.telefono && (
                <p className="text-red-500 text-sm">{errors.telefono}</p>
              )}
            </div>

            <div>
              <label className="font-medium">Dirección</label>
              <input
                className="w-full p-3 mt-1 border rounded-lg"
                name="direccion"
                value={form.direccion}
                onChange={handleChange}
              />
              {errors.direccion && (
                <p className="text-red-500 text-sm">{errors.direccion}</p>
              )}
            </div>

            <div>
              <label className="font-medium">Provincia</label>
              <select
                className="w-full p-3 mt-1 border rounded-lg"
                name="provincia"
                value={form.provincia}
                onChange={handleChange}
              >
                <option value="">Seleccione una provincia</option>
                <option>Santo Domingo</option>
                <option>Distrito Nacional</option>
                <option>Santiago</option>
                <option>La Vega</option>
                <option>Puerto Plata</option>
              </select>

              {errors.provincia && (
                <p className="text-red-500 text-sm">{errors.provincia}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-900 transition"
            >
              {procesando ? "Procesando..." : "Confirmar Pedido"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default CheckoutPage;