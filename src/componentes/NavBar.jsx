 import React, { useState } from 'react';
import { navbarLinks } from '../constantes/Links';
import { useCart } from '../context/CartContext.jsx';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { 
    HiOutlineShoppingBag, 
    HiOutlineLogout, 
    HiOutlineLogin, 
    HiOutlineUserCircle, 
    HiOutlineSwitchHorizontal // Icono para el cambio de rol
} from 'react-icons/hi';
import { FaBarsStaggered } from 'react-icons/fa6';
import { Logo } from './compartidos/Logo';
import { useAuth } from "../context/AuthContext"; // Usamos solo el Contexto

export const NavBar = () => {
    // 1. Usamos el hook useAuth para todo lo relacionado con el usuario
    const { user, userRole, logout, cambiarRol } = useAuth();
    const navigate = useNavigate();
    const { cart } = useCart();
    
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

    // Estados para búsqueda (mantenemos tu lógica)
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearchVisible, setIsSearchVisible] = useState(false);
    const [loadingRol, setLoadingRol] = useState(false);

    // --- FUNCIÓN PARA CERRAR SESIÓN ---
    const handleLogout = async () => {
        try {
            await logout(); // Usamos la función del contexto
            console.log('Sesión cerrada');
            navigate('/');
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    };

    // --- FUNCIÓN PARA CAMBIAR ROL ---
    const handleToggleRol = async () => {
        if (loadingRol || !user) return;
        setLoadingRol(true);

        // Determinamos el rol opuesto
        const nuevoRol = userRole === "vendedor" ? "cliente" : "vendedor";

        try {
            // Llamamos a la función de tu AuthContext
            await cambiarRol(user.uid, nuevoRol);

            // Redirección inteligente según el nuevo rol
            if (nuevoRol === "vendedor") {
                navigate("/vendedor");
            } else {
                navigate("/");
            }
        } catch (error) {
            console.error("Error al cambiar de rol:", error);
        } finally {
            setLoadingRol(false);
        }
    };

    // --- LÓGICA DE CARRITO ---
    const handleCartClick = () => {
        if (user) {
            navigate('/cart');
        } else {
            navigate('/login');
        }
    };

    return (
        <header className='bg-white text-black py-4 flex items-center justify-between px-5 border-b border-slate-200 lg:px-12'>
            {/* Logo */}
            <Logo />
            
            {/* Menú de Navegación (Solo visible si NO estamos en modo vendedor para no saturar) */}
            <nav className='space-x-5 hidden md:flex'>
                {userRole !== 'vendedor' && navbarLinks.map(link => (
                    <NavLink 
                        key={link.id} 
                        to={link.href} 
                        className={({ isActive }) => `${isActive ? 'text-cyan-600 underline' : ''} transition-all duration-300 font-medium hover:text-cyan-600 hover:underline`}
                    >
                        {link.title}
                    </NavLink>
                ))}
            </nav>

            <div className='flex items-center gap-4'>
                
                {/* --- SECCIÓN DE USUARIO --- */}
                {user && (
                    <div className='flex items-center gap-4'>
                        
                        {/* 1. Botón de Cambio de Rol */}
                        <button
                            onClick={handleToggleRol}
                            disabled={loadingRol}
                            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                                userRole === 'vendedor' 
                                    ? 'bg-purple-100 text-purple-700 border-purple-300 hover:bg-purple-200' 
                                    : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                            }`}
                            title={userRole === 'vendedor' ? "Volver a comprar" : "Ir a vender"}
                        >
                            <HiOutlineSwitchHorizontal size={16} />
                            {loadingRol ? "..." : (userRole === 'vendedor' ? "Modo Cliente" : "Vender")}
                        </button>

                        {/* 2. Info Usuario */}
                        <div className='flex items-center gap-2 text-slate-700'>
                            <HiOutlineUserCircle size={25} className='text-cyan-600'/>
                            <span className='text-sm font-medium hidden xl:inline'>
                                {user.email?.split('@')[0]} {/* Muestra solo la parte antes del @ para ahorrar espacio */}
                            </span>
                        </div>
                    </div>
                )}

                {/* --- CARRITO (Ocultar si es vendedor, opcional) --- */}
                {userRole !== 'vendedor' && (
                    <button 
                        onClick={handleCartClick} 
                        className='relative text-slate-700 hover:text-cyan-600 transition-colors'
                        title="Ver Carrito"
                    >
                        <span className='absolute -bottom-2 -right-2 w-5 h-5 flex items-center justify-center bg-black text-white text-xs rounded-full'>
                            {totalItems}
                        </span>
                        <HiOutlineShoppingBag size={25} />
                    </button>
                )}

                {/* --- BOTONES LOGIN / LOGOUT --- */}
                {user ? (
                    <button 
                        onClick={handleLogout}
                        className='flex items-center gap-2 px-4 py-2 border border-slate-700 rounded-full bg-slate-700 text-white hover:bg-red-600 hover:border-red-600 transition-all duration-300 shadow-md'
                        title="Cerrar Sesión"
                    >
                        <HiOutlineLogout size={20} />
                        <span className='text-sm font-semibold hidden lg:inline'>Salir</span>
                    </button>
                ) : (
                    <Link 
                        to='/login'
                        className='flex items-center gap-2 px-4 py-2 border border-slate-700 rounded-full text-slate-700 hover:bg-slate-100 transition-all duration-300 shadow-md'
                        title="Iniciar Sesión"
                    >
                        <HiOutlineLogin size={20} />
                        <span className='text-sm font-semibold hidden lg:inline'>Entrar</span>
                    </Link>
                )}
            </div>

            <button className='md:hidden'>
                <FaBarsStaggered size={25}/>
            </button>
        </header>
    );
}