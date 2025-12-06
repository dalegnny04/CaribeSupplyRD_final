 import { useCart } from "/src/context/cartcontext.jsx";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const { cart, total, increaseQuantity, decreaseQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto p-5 pb-20">
      <h2 className="text-4xl font-bold text-center mb-10">Carrito de Compras</h2>

      {cart.length === 0 ? (
        <p className="text-center text-gray-500 text-lg">Tu carrito está vacío.</p>
      ) : (
        cart.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center bg-white p-5 mb-5 border rounded-xl shadow-sm"
          >
            {/* IMAGEN */}
            <div className="flex items-center gap-4">
              <img
                src={item.image}
                alt={item.title || item.name}
                className="w-20 h-20 object-contain border rounded-lg"
              />

              <div>
                <h3 className="text-lg font-semibold">{item.title || item.name}</h3>
                <p className="text-gray-600">RD${item.price}</p>
              </div>
            </div>

            {/* QUANTITY */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => decreaseQuantity(item.id)}
                className="w-8 h-8 bg-gray-200 rounded"
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                onClick={() => increaseQuantity(item.id)}
                className="w-8 h-8 bg-gray-200 rounded"
              >
                +
              </button>
            </div>

            {/* REMOVE */}
            <button
              onClick={() => removeFromCart(item.id)}
              className="text-red-500 font-semibold hover:underline"
            >
              Eliminar
            </button>
          </div>
        ))
      )}

      {/* TOTAL */}
      {cart.length > 0 && (
        <div className="text-right mt-6">
          <p className="text-2xl font-bold text-green-600">
            Total: RD${total.toFixed(2)}
          </p>
        </div>
      )}

      {/* BOTÓN PARA PAGO */}
      {cart.length > 0 && (
        <button
          onClick={() => navigate("/checkout")}
          className="w-full bg-black text-white py-4 mt-6 rounded-xl text-lg font-semibold hover:bg-gray-900 transition"
        >
          Proceder al Pago
        </button>
      )}
    </div>
  );
};
export default CartPage;