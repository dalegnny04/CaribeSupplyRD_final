import React, { createContext, useContext, useState, useEffect } from "react";
import { 
    supabase, 
    loginUser, 
    registerUser, 
    logoutUser, 
    getRoleFromDatabase  
} from "../supabase/Credenciales"; 

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    
    const obtenerRolUsuario = async (userId) => {
        
        return await getRoleFromDatabase(userId); 
    };

    const registro = async (email, password, datosAdicionales) => {
        
        return await registerUser(email, password, datosAdicionales);
    };

    const login = async (email, password) => {
         
        return await loginUser(email, password);
    };

    const logout = () => {
        
        return logoutUser();
    };

    
    const cambiarRol = async (userId, nuevoRol) => {
        try {
             
            const { error } = await supabase
                .from('usuarios')
                .update({ rol: nuevoRol })
                .eq('id', userId);  
            if (error) throw error;
            
             
            if (user?.id === userId) {
                setUserRole(nuevoRol);
            }
            return true;
        } catch (error) {
            console.error("Error cambiando rol en Supabase:", error);
            throw error;
        }
    };
     
    useEffect(() => {
        
        supabase.auth.getSession().then(({ data: { session } }) => {
            manejarSesion(session);
        });

         
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                manejarSesion(session);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    // Función auxiliar para procesar la sesión y buscar el rol
    const manejarSesion = async (session) => {
        if (session?.user) {
            setUser(session.user);
            // Buscamos el rol en la DB usando el user.id (UUID)
            const rol = await getRoleFromDatabase(session.user.id);
            setUserRole(rol);
        } else {
            setUser(null);
            setUserRole(null);
        }
        setLoading(false);
    };

    const value = {
        user,
        userRole,
        registro,
        login,
        logout,
        loading,
        obtenerRolUsuario,
        cambiarRol  
    };

    return (
        <AuthContext.Provider value={value}>
           
            {!loading && children}
        </AuthContext.Provider>
    );
};