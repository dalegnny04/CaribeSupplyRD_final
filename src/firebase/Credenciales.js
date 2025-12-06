 import { initializeApp } from "firebase/app";
// Importaciones de Firestore para guardar y leer el rol del usuario
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore"; 
// Importaciones de Auth
import { getAuth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, updateProfile, onAuthStateChanged } from "firebase/auth"; 
import { getStorage } from "firebase/storage";

// Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD8hh-60R0q2RfOAQ5CFKNyyrF3eQNuaQo",
  authDomain: "econmmerce.firebaseapp.com",
  projectId: "econmmerce",
  storageBucket: "econmmerce.firebasestorage.app",
  messagingSenderId: "652545670040",
  appId: "1:652545670040:web:f0c9b2ff2fd257617749ed",
  measurementId: "G-K8P89PKDQD"
};

// Inicializar Firebase
const appFirebase = initializeApp(firebaseConfig);

// Exportar instancias de servicios
export const db = getFirestore(appFirebase);
export const auth = getAuth(appFirebase); 
export const storage = getStorage(appFirebase); // ✅ CORREGIDO: Usar 'appFirebase' en lugar de 'app'

// --- Funciones de Autenticación y Roles ---

/**
 * Registra un nuevo usuario y guarda su rol en Firestore.
 * @param {string} email 
 * @param {string} password 
 * @param {string} displayName - Nombre a mostrar del usuario.
 * @param {string} role - 'cliente' o 'vendedor'.
 */
export const registerUser = async (email, password, displayName, role = 'cliente') => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await updateProfile(user, { displayName: displayName });

        // ✅ CORREGIDO: Usar la colección 'usuarios' para consistencia con AuthContext.jsx
        await setDoc(doc(db, "usuarios", user.uid), {
            email: email,
            displayName: displayName,
            rol: role, // ✅ Usar 'rol' en minúsculas para consistencia
            createdAt: new Date()
        });
        
        return userCredential;
    } catch (e) {
        console.error("Error al registrar el usuario:", e);
        throw e;
    }
};

export const loginUser = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
};

export const logoutUser = async () => {
    return signOut(auth);
}

/**
 * Obtiene el rol del usuario desde Firestore.
 * @param {string} uid - ID del usuario.
 * @returns {Promise<string>} El rol del usuario o 'cliente' por defecto.
 */
export const getRoleFromFirestore = async (uid) => {
    try {
        // ✅ CORREGIDO: Usar la colección 'usuarios'
        const userDocRef = doc(db, "usuarios", uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
            // ✅ Usar 'rol' en minúsculas para consistencia
            return userDoc.data().rol || 'cliente'; 
        }
        return 'cliente';
    } catch (e) {
        console.error("Error al obtener el rol del usuario:", e);
        return 'cliente';
    }
};

export default appFirebase;