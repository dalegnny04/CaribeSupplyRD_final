import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router-dom'
import { router } from '/src/router/index.jsx'
import Autentificacion from './helpers/Autentificacion.jsx';
import { CartProvider } from '/src/context/cartcontext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>  
      <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
    <Autentificacion/>
       </AuthProvider>
    
  </StrictMode>
)
