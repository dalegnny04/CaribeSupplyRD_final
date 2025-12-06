 import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
// Importamos la función directa para no depender de la velocidad del Context
import { obtenerRolUsuario } from "../services/Usuario.js"; 

const Login = () => {
  const { login, registro } = useAuth();
  const navigate = useNavigate();
  
  const [isRegistro, setIsRegistro] = useState(false);
  // Nuevo estado para el checkbox de vendedor
  const [isVendedor, setIsVendedor] = useState(false); 
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    nombre: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let user;

      if (isRegistro) {
        // REGISTRO
        // Pasamos el rol dinámicamente según el checkbox
        user = await registro(formData.email, formData.password, {
          nombre: formData.nombre,
          rol: isVendedor ? "vendedor" : "cliente" 
        });
        alert("✅ Registro exitoso.");
      } else {
        // LOGIN
        const userCredential = await login(formData.email, formData.password);
        user = userCredential; // AuthContext devuelve el user
      }

      // --- LÓGICA DE REDIRECCIÓN SEGURA ---
      // Consultamos el rol directamente a Firestore para decidir a dónde ir
      // sin esperar a que se actualice el Contexto.
      const rolDetectado = await obtenerRolUsuario(user.uid);

      if (rolDetectado === "vendedor" || rolDetectado === "admin") {
        navigate("/vendedor");
      } else {
        navigate("/");
      }

    } catch (error) {
      console.error("Error:", error);
      // Manejo de errores (sin cambios)
      if (error.code === "auth/invalid-credential") {
        setError("❌ Credenciales incorrectas.");
      } else if (error.code === "auth/email-already-in-use") {
        setError("❌ Este email ya está registrado.");
      } else {
        setError(`❌ Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isRegistro ? "Crear Cuenta" : "Iniciar Sesión"}
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistro && (
            <div>
              <label className="block text-sm font-medium mb-2">Nombre Completo</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Correo Electrónico</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contraseña</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              minLength={6}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>

          {/* CHECKBOX PARA SER VENDEDOR (Solo visible en registro) */}
          {isRegistro && (
            <div className="flex items-center mt-2">
              <input
                id="vendedor-checkbox"
                type="checkbox"
                checked={isVendedor}
                onChange={(e) => setIsVendedor(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="vendedor-checkbox" className="ml-2 text-sm font-medium text-gray-900">
                Quiero registrarme como <span className="text-blue-600 font-bold">Vendedor</span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded-lg text-white font-semibold transition ${
              loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Procesando..." : (isRegistro ? "Registrarse" : "Iniciar Sesión")}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsRegistro(!isRegistro);
              setError("");
              setFormData({ email: "", password: "", nombre: "" });
              setIsVendedor(false); // Resetear checkbox
            }}
            className="text-blue-600 font-semibold hover:underline mt-2"
          >
            {isRegistro ? "¿Ya tienes cuenta? Inicia Sesión" : "¿No tienes cuenta? Regístrate"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;