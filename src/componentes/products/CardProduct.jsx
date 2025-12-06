 import { useState, useEffect } from "react";
import { FiPlus } from "react-icons/fi";
import PropTypes from "prop-types";
import { useCart } from "/src/context/cartcontext.jsx";
import { formatPrice } from "../../helpers/index.js";

// ✅ URL de imagen de reemplazo por si falla la URL de la base de datos
const FALLBACK_IMAGE = "https://placehold.co/350x250?text=Imagen+No+Disponible";

export const CardProduct = ({ product }) => {
  const { addToCart } = useCart();

  // 1. DESESTRUCTURACIÓN Y CÁLCULOS BÁSICOS
  const { 
    id, 
    name, 
    price, 
    slug, 
    // ❌ Eliminamos 'colors' de la desestructuración, ya no se usa
    variants,
    stock: simpleStock, 
    imagenURL: simpleImageURL, 
    images 
  } = product; 

  const safePrice = typeof price === 'number' && !isNaN(price) ? price : 0;
  
  const primaryImage = 
    (images && images.length > 0) 
      ? images[0]       
      : simpleImageURL; 
      
  // ✅ Comprobación de la URL final con fallback
  const imageSrc = primaryImage || FALLBACK_IMAGE;
      
  // ✅ Comprobación robusta para variantes
  const hasVariants = variants && variants.length > 0;

  // 2. DECLARACIÓN DE TODOS LOS ESTADOS (HOOKS)
  // ❌ Eliminamos el estado activeColor (ya no se necesita sin el selector)
  
  const [isAdded, setIsAdded] = useState(false);
  const [imgOpen, setImgOpen] = useState(null); 
  
  
  // 3. CÁLCULOS DERIVADOS (dependen de estados o props)
  
  // En productos sin selector de color, seleccionamos la primera variante por defecto.
  const selectedVariant = hasVariants
    ? variants[0] 
    : null;

  // Lógica de Stock corregida:
  const stock = hasVariants 
    ? (selectedVariant?.stock ?? 0) 
    : (simpleStock ?? 0);
 
  
  useEffect(() => {
    let timer;
    if (isAdded) {
      timer = setTimeout(() => {
        setIsAdded(false);
      }, 1500); 
    }
    return () => clearTimeout(timer);
  }, [isAdded]);

  const handleAddToCart = () => {
    if (stock <= 0) return;
    
    addToCart({
      id,
      name,
      price,
      img: imageSrc, // ✅ Usamos la fuente de imagen corregida
      variantId: selectedVariant?.id || "default",
      stock,
    });
    
    setIsAdded(true);
  };

  // LÓGICA DE CLASES Y CONTENIDO DINÁMICO
  const isAgotado = stock <= 0;

  const buttonClasses = isAgotado
    ? 'bg-gray-400 text-gray-700 border-gray-400 opacity-70' 
    : isAdded
    ? 'bg-blue-800 text-white border-blue-800' 
    : 'bg-white text-gray-800 border-slate-200 hover:bg-stone-100'; 

  const buttonContent = isAgotado ? (
    "❌ Agotado"
  ) : isAdded ? (
    "✅ Añadido"
  ) : (
    <>
      <FiPlus />
      Añadir
    </>
  );

  return (
    <div className="flex flex-col gap-6 relative">

      <div className="relative group overflow-hidden">

        <div
          className="flex h-[350px] w-full items-center justify-center py-2 lg:h-[250px]"
        >
          <img
            // ✅ Usamos la fuente de imagen corregida
            src={imageSrc} 
            alt={name}
            className="object-contain h-full w-full cursor-pointer"
            onClick={() => setImgOpen(imageSrc)} // ✅ Usamos la fuente de imagen corregida
          />
        </div>

        <button
          onClick={handleAddToCart}
          className={`border absolute w-full bottom-0 py-3 rounded-3xl flex items-center justify-center gap-1 text-sm font-medium translate-y-full transition-all duration-300 group-hover:translate-y-0 ${buttonClasses} ${isAgotado ? 'cursor-not-allowed' : ''}`}
          disabled={isAgotado} 
        >
          {buttonContent}
        </button>
      </div>

      <div className="flex flex-col gap-1 items-center">
        <p className="text-[15px] font-medium">{name}</p>
        <p className="text-[15px] font-medium">{formatPrice(safePrice)}</p> 

        {/* ❌ ELIMINADO: Bloque de selección de colores */}
        
      </div>

      {isAgotado && (
        <div className="absolute top-2 left-2 text-xs bg-red-500 text-white px-2 py-1 rounded-full font-semibold">
          Agotado
        </div>
      )}

      {imgOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={() => setImgOpen(null)}
        >
          <img
            src={imgOpen}
            alt={`Vista ampliada de ${name}`}
            className="max-w-[90%] max-h-[90%] rounded-lg shadow-lg"
          />
        </div>
      )}
    </div>
  );
};

// ... PropTypes (se han dejado las propiedades para compatibilidad futura)
CardProduct.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    slug: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.string), 
    imagenURL: PropTypes.string, 
    colors: PropTypes.array, // Se mantiene por si otros productos lo usan
    variants: PropTypes.array,
    stock: PropTypes.number, 
  }).isRequired,
};