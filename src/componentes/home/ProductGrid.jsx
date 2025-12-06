import PropTypes from "prop-types";
import { CardProduct } from "../products/CardProduct";
 

export const ProductGrid = ({ title, products }) => {
  return (
    <div className="my-32">
      <h2 className="text-3xl font-semibold text-center mb-8 md:text-4xl lg:text-5xl">
        {title}
      </h2>

      <div className="grid grid-cols-1 gap-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {products?.map((product) => (
          <CardProduct
            // Prop 'product' completo para acceso interno en CardProduct
            product={product}
            key={product.id}
            name={product.name}
            price={product.price}
            colors={product.colors}

             
            i img={
              (product?.images && product.images.length > 0)
                ? product.images[0]
                : product.imagenURL || product.image || null  
            }

            
            stock={product.stock}

            slug={product.slug}
            variants={product.variants}
          />
        ))}
      </div>
    </div>
  );
};

ProductGrid.propTypes = {
  title: PropTypes.string.isRequired,
  products: PropTypes.array.isRequired,
};