 import React, { useState } from 'react'; 
import { supabase } from '../../supabase/Credenciales.js'; 

const NEWSLETTER_TABLE = "suscripciones"; 
const BUCKET_NAME = "productos"; // Esta constante no es necesaria aquí, pero la mantengo si la usas globalmente.

/**
 * Función que guarda un correo en la tabla de suscripciones de Supabase.
 * @param {string} email - Correo electrónico a suscribir.
 */
const suscribirEmail = async (email) => {
    try {
        // En Supabase, para manejar duplicados, la columna 'email' debe ser UNIQUE.
        // Si usas `.insert([...], { onConflict: 'email' })` y el backend está configurado, 
        // Supabase ignorará o actualizará la fila existente, previniendo errores de duplicidad.
        const { error } = await supabase
            .from(NEWSLETTER_TABLE)
            .insert([
                { 
                    email: email, 
                    fecha_suscripcion: new Date().toISOString()  
                }
            ], { onConflict: 'email' }); 
            
        if (error) throw error;
        
        return true;
    } catch (error) {
        console.error("Error al suscribir el correo en Supabase:", error);
        // El error 23505 es por violación de unicidad, si tu tabla 'suscripciones' tiene 'email' como UNIQUE.
        if (error.code === '23505') {
            throw new Error("Este correo ya está suscrito. ¡Gracias!");
        }
        throw new Error("No se pudo completar la suscripción.");
    }
};


export const Newsletter = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsLoading(true);

        try {
            if (!email || !email.includes('@')) {
                throw new Error("Por favor, introduce un correo electrónico válido.");
            }
            await suscribirEmail(email); 

            setEmail('');
            setIsSuccess(true);
            setMessage('¡Suscripción exitosa! 🎉 Revisa tu correo.');
            
        } catch (error) {
            setIsSuccess(false);
            setMessage(`Algo salió mal: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        // CONTENEDOR PRINCIPAL CON IMAGEN DE FONDO
        <div className='relative bg-gray-500 text-white py-20'>
            
            {/* IMAGEN DE FONDO */}
            <div 
                className='absolute inset-0 bg-cover bg-center opacity-70 h-full'
                // ⚠️ Asegúrate de que esta ruta de imagen sea accesible en tu proyecto
                style={{ backgroundImage: 'url(/img/newlestter.jpg)' }} 
            />
            
            {/* Contenido del Newsletter */}
            {/* Utilizamos z-10 para asegurar que el contenido esté sobre la imagen */}
            <div className="container mx-auto z-10 relative p-5 md:p-0"> 
                
                <div className='w-full text-black bg-white p-12 space-y-5 md:w-[50%] lg:w-[40%]'>
                    <p className='text-xs uppercase font-semibold'>
                        Suscríbete y recibe promociones exclusivas
                    </p>
                    <p className="text-xs font-medium w-[80%] leading-5">
                        Ingresa el correo para recibir ofertas
                    </p>
                    
                    {/* FORMULARIO */}
                    <form onSubmit={handleSubmit} className='flex flex-col gap-5 xl:flex-row'>
                        
                        <input
                            type='email'
                            className='border-slate-200 focus:outline-none rounded-full py-3 px-5 w-full text-xs font-medium' 
                            placeholder='Correo electrónico'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={isLoading}
                        />

                        <button 
                            type='submit'
                            disabled={isLoading}
                            className=' bg-black text-white font-semibold rounded-full uppercase tracking-wider py-3 text-xs xl:px-5 disabled:bg-gray-400 disabled:cursor-not-allowed'
                        > 
                            {isLoading ? 'Enviando...' : 'Suscribirme'}
                        </button>
                    </form>
                    
                    {/* MENSAJES DE ESTADO */}
                    {message && (
                        <div className={`mt-4 p-3 rounded-lg text-center text-xs font-medium ${isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {message}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};