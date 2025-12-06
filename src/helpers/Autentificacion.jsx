 

import { useState, useEffect } from "react";
 
import { supabase } from "../supabase/Credenciales.js"; 

 
function Autentificacion() {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        
        supabase.auth.getSession()
            .then(() => {
                
                setLoading(false);
            })
            .catch(error => {
                console.error("Error inicializando Supabase Auth:", error);
                
                setLoading(false);
            });
        
        
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-white">
                <div className="text-xl font-semibold">Cargando...</div>
            </div>
        );
    }
 
    return null; 
}

export default Autentificacion;