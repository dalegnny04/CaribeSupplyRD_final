 import React, { createContext, useContext, useState, useEffect } from "react";
import { auth, db } from "../firebase/Credenciales";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Función para obtener el rol del usuario
  const obtenerRolUsuario = async (userId) => {
    try {
      const userRef = doc(db, "usuarios", userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return userSnap.data().rol || "cliente";
      }
      return "cliente";
    } catch (error) {
      console.error("Error obteniendo rol:", error);
      return "cliente";
    }
  };

  // Registrar usuario
  const registro = async (email, password, datosAdicionales = {}) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Crear documento en Firestore con rol por defecto "cliente"
      await setDoc(doc(db, "usuarios", user.uid), {
        email: user.email,
        rol: datosAdicionales.rol || "cliente",
        nombre: datosAdicionales.nombre || "",
        fechaCreacion: new Date(),
        ...datosAdicionales
      });
      
      return user;
    } catch (error) {
      throw error;
    }
  };

  // Iniciar sesión
  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  // Cerrar sesión
  const logout = () => {
    return signOut(auth);
  };

  // Cambiar rol de usuario (solo admin)
  const cambiarRol = async (userId, nuevoRol) => {
    try {
      const userRef = doc(db, "usuarios", userId);
      await setDoc(userRef, { rol: nuevoRol }, { merge: true });
      
      // Si es el usuario actual, actualizar el estado
      if (user?.uid === userId) {
        setUserRole(nuevoRol);
      }
      return true;
    } catch (error) {
      console.error("Error cambiando rol:", error);
      throw error;
    }
  };

  // Observador de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Obtener el rol del usuario
        const rol = await obtenerRolUsuario(currentUser.uid);
        setUserRole(rol);
      } else {
        setUserRole(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userRole,
    registro,
    login,
    logout,
    cambiarRol,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};