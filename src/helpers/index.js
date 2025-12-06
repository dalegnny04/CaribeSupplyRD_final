// index.js (Corrección de prepareProducts)

// Formatear precio en pesos dominicanos (RD$)
export const formatPrice = (price) => {
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};


export const prepareProducts = (products) => {
  return products.map((product) => {
    const productVariants = product.variants || [];
    const colors = productVariants.reduce((acc, variant) => {
      const existingColor = acc.find((item) => item.color === variant.color);


      const variantPrice = Number(variant.price);

      // Si variantPrice no es un número válido (NaN), lo omitimos para el cálculo inicial.
      if (isNaN(variantPrice)) return acc;


      if (existingColor) {
        existingColor.price = Math.min(existingColor.price, variantPrice);
      } else {
        acc.push({
          color: variant.color,
          price: variantPrice,
          name: variant.color_name,
        });
      }
      return acc;
    }, []);

    const validPrices = colors.map((item) => item.price).filter(p => !isNaN(p));


    const price = validPrices.length > 0 ? Math.min(...validPrices) : product.price || 0;

    return {
      ...product,
      price,
      colors: colors.map(({ name, color }) => ({ name, color })),
      // 3. 🟢 CORRECCIÓN FINAL: Usar productVariants para asegurar que es un array
      variants: productVariants,
    };
  });
};