 # 📦 CaribeSupply: eCommerce RD

## Integrantes del grupo
- **Dalegnny Abreu** – 100609681
- **Kleiber Pérez** – 100453725
- **Luis Sebastián Pérez** – 100516592

---

## Descripción del proyecto
**CaribeSupply** es una plataforma de comercio electrónico diseñada para conectar directamente a **productores locales, artesanos y microempresas** de la República Dominicana con el mercado global. Nuestro objetivo principal es llevar un "pedacito de la Rep. Dom. al mundo" con autenticidad y calidad.

El proyecto incluye:
* Un **módulo completo de carrito de compras** con control de cantidad y gestión de stock.
* Componentes para la visualización y listado de productos (`CardProduct`).
* Componentes de características destacadas (`FeatureGrip`) con diseño **totalmente responsivo**.

---

## 🛠️ Tecnologías Utilizadas
El *frontend* de este proyecto fue construido utilizando las siguientes tecnologías:

* **React:** Biblioteca principal para la construcción de la interfaz de usuario.
* **React Router:** Utilizado para la gestión de rutas de navegación entre las diferentes vistas del sitio (ej: `/carrito`, `/checkout`).
* **React Icons:** Para una fácil incorporación de íconos en el diseño del carrito, botones y características.
* **Supabase:** Utilizado para la gestión del *backend*, base de datos y autenticación de la plataforma.
* **Tailwind CSS:** Framework de CSS utilizado para desarrollar un diseño altamente responsivo y modular.

---

## Notas Importantes
* Se ha implementado la lógica completa de gestión del carrito en **`CartContext.jsx`**, incluyendo las funciones **`increaseQuantity`** y **`decreaseQuantity`** para modificar la cantidad de productos ya añadidos.
* Se ha agregado la vista principal del carrito en **`CartPage.jsx`**, donde se gestionan las cantidades, se visualizan los subtotales y se procede al pago.
