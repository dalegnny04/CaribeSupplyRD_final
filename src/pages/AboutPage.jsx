const AboutPage = () => {
  return (
    <div className="w-full">

      {/* HERO / BANNER */}
      <div className="relative h-64 md:h-80 w-full rounded-b-3xl overflow-hidden shadow-md">
        <img
          src="https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=1400&q=60"
          alt="CaribeSupply Banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <h1 className="text-white text-4xl md:text-5xl font-bold drop-shadow-lg">
            Conectando el Caribe con el Mundo
          </h1>
        </div>
      </div>

      <div className="p-6 max-w-5xl mx-auto">

        {/* SECCIÓN QUIÉNES SOMOS */}
        <section className="mt-10">
          <h2 className="text-3xl font-bold text-center mb-6">¿Quiénes Somos?</h2>
          <p className="text-gray-700 text-lg leading-relaxed text-center max-w-3xl mx-auto">
            <span className="font-semibold text-black">CaribeSupply S.A.S.</span> 
            es una plataforma dominicana diseñada para impulsar a 
            <span className="font-semibold"> artesanos, productores locales y microempresas</span>.
            Conectamos sus productos con clientes del país y del extranjero usando tecnología moderna,
            diseño atractivo y herramientas que facilitan su crecimiento.
          </p>

          {/* ICONOS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            <div className="bg-white p-6 rounded-xl shadow-lg border hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="text-4xl mb-3 text-blue-600 text-center">🌍</div>
              <h3 className="text-xl font-semibold text-center mb-2">Alcance Global</h3>
              <p className="text-gray-600 text-center">
                Llevamos el talento local más allá de las fronteras.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="text-4xl mb-3 text-green-600 text-center">🛍️</div>
              <h3 className="text-xl font-semibold text-center mb-2">Productos Auténticos</h3>
              <p className="text-gray-600 text-center">
                Selección cuidada de artesanía y producción local.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="text-4xl mb-3 text-yellow-500 text-center">🤝</div>
              <h3 className="text-xl font-semibold text-center mb-2">Apoyo a Emprendedores</h3>
              <p className="text-gray-600 text-center">
                Impulsamos a pequeños negocios del Caribe.
              </p>
            </div>
          </div>
        </section>

        {/* MISIÓN - VISIÓN */}
        <section className="mt-16">
          <h2 className="text-3xl font-bold text-center mb-8">Nuestra Esencia</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* MISIÓN */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-xl shadow-md border">
              <h3 className="text-2xl font-semibold mb-3">Misión</h3>
              <p className="text-gray-700 text-lg">
                Facilitar el crecimiento de productores locales con herramientas tecnológicas accesibles
                que impulsen su visibilidad y oportunidades comerciales.
              </p>
            </div>

            {/* VISIÓN */}
            <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-xl shadow-md border">
              <h3 className="text-2xl font-semibold mb-3">Visión</h3>
              <p className="text-gray-700 text-lg">
                Ser el puente digital más importante entre la artesanía del Caribe y clientes
                internacionales, promoviendo comercio sostenible y justo.
              </p>
            </div>
          </div>
        </section>

        {/* VALORES */}
        <section className="mt-16">
          <h2 className="text-3xl font-bold text-center mb-8">Nuestros Valores</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-lg border">
              <h3 className="text-xl font-semibold mb-3">🤝 Transparencia</h3>
              <p className="text-gray-700">Procesos claros, honestos y confiables para productores y clientes.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border">
              <h3 className="text-xl font-semibold mb-3">💡 Innovación</h3>
              <p className="text-gray-700">Apostamos por tecnología moderna para crear nuevas oportunidades.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border">
              <h3 className="text-xl font-semibold mb-3">🌱 Inclusión</h3>
              <p className="text-gray-700">Damos voz y espacio a artesanos y microempresas.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border">
              <h3 className="text-xl font-semibold mb-3">🎨 Calidad</h3>
              <p className="text-gray-700">Cada producto refleja autenticidad y trabajo local.</p>
            </div>
          </div>
        </section>

        {/* QUE HACEMOS */}
        <section className="mt-16 mb-20">
          <h2 className="text-3xl font-bold text-center mb-8">¿Qué hacemos?</h2>

          <div className="bg-white p-8 rounded-xl shadow-lg border">
            <ul className="text-gray-700 text-lg space-y-3">
              <li>✔ Conectamos productos locales con clientes globales.</li>
              <li>✔ Ofrecemos una plataforma moderna para mostrar catálogos.</li>
              <li>✔ Integramos APIs en tiempo real: clima, tasas de cambio y logística.</li>
              <li>✔ Brindamos herramientas para simular ventas y mejorar la experiencia.</li>
              <li>✔ Apoyamos a artesanos y emprendedores con visibilidad digital.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
export default AboutPage;