import { Routes, Route, Link, useLocation } from "react-router-dom";
import { CargarCSV } from "./components/CargarCSV";
import { ListaEstudiantes } from "./components/ListaEstudiantes";

function App() {
  // Usamos useLocation para saber en qué pestaña estamos y pintar el botón activo
  const location = useLocation();

  return (
    <div className="min-h-screen w-screen bg-red-500 flex flex-col overflow-y-auto font-sans antialiased">

      {/* Barra de navegación estilizada con Glassmorphism */}
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/10 px-8 py-4 flex items-center justify-between shadow-md sticky top-0 z-50">
        
        {/* Título o Logo del sistema */}
        <div className="text-white font-extrabold text-xl tracking-wider select-none hidden sm:block">
          Poli<span className="text-red-200 font-light">Usuarios</span>
        </div>

        {/* Contenedor de Links */}
        <div className="flex gap-4 w-full sm:w-auto justify-center">
          <Link
            to="/"
            className={`px-5 py-2.5 rounded-xl font-bold shadow-sm transition-all duration-200 text-sm tracking-wide flex items-center gap-2 border ${
              location.pathname === "/"
                ? "bg-white text-red-600 border-white scale-105"
                : "bg-transparent text-white border-white/20 hover:bg-white/10 hover:border-white/40"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
            </svg>
            Cargar CSV
          </Link>

          <Link
            to="/lista"
            className={`px-5 py-2.5 rounded-xl font-bold shadow-sm transition-all duration-200 text-sm tracking-wide flex items-center gap-2 border ${
              location.pathname === "/lista"
                ? "bg-white text-red-600 border-white scale-105"
                : "bg-transparent text-white border-white/20 hover:bg-white/10 hover:border-white/40"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
            Ver Datos en Vivo
          </Link>
        </div>

      </nav>

      {/* Contenedor de las vistas con padding superior */}
      <main className="flex-1 py-8 px-4 sm:px-6 w-full">
        <Routes>
          <Route path="/" element={<CargarCSV />} />
          <Route path="/lista" element={<ListaEstudiantes />} />
        </Routes>
      </main>

    </div>
  );
}

export default App;