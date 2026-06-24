// src/components/CargarCSV.tsx
import { useRef, useState } from "react";
import Papa from "papaparse";
import { db } from "../firebase/firebase"; 
import { collection, addDoc } from "firebase/firestore";

interface Estudiante {
  apellido: string;
  correo: string;
  direccion: string;
  edad: number;
  jornada: string;
  nombre: string;
  semestre: number;
  sexo: string;
  telefono: string;
  universidad: string;
}

export const CargarCSV = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [datos, setDatos] = useState<Estudiante[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [subidoConExito, setSubidoConExito] = useState(false);

  const seleccionarArchivo = () => {
    if (subiendo) return;
    inputRef.current?.click();
  };

  const leerCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setSubidoConExito(false);

    Papa.parse(archivo, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (resultado) => {
        setDatos(resultado.data as Estudiante[]);
      },
    });
  };

  const subirAFirebase = async () => {
    if (datos.length === 0 || subiendo) return;

    setSubiendo(true);
    try {
      const estudiantesRef = collection(db, "estudiantes");
      const promesas = datos.map((estudiante) => addDoc(estudiantesRef, estudiante));
      await Promise.all(promesas);

      setSubidoConExito(true);
      setDatos([]); 
      if (inputRef.current) inputRef.current.value = ""; 
    } catch (error) {
      console.error("Error al subir los datos a Firebase:", error);
      alert("Hubo un problema al guardar. Asegúrate de tener Firestore en 'Modo de prueba'.");
    } finally {
      setSubiendo(false);
    }
  };

  return (
    /* 🚀 CAMBIO CLAVE: Cambiado a max-w-7xl y px-4 para alinearse perfectamente con la ListaEstudiantes */
    <div className="flex flex-col items-center justify-center p-2 w-full max-w-7xl mx-auto px-4">
      
      {/* Tarjeta de Carga */}
      <div className="flex flex-col items-center justify-center p-8 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl max-w-md w-full transition-all duration-300 hover:shadow-2xl mb-8">
        <input
          type="file"
          accept=".csv"
          hidden
          ref={inputRef}
          onChange={leerCSV}
          disabled={subiendo}
        />

        <div className="mb-4 text-white/80 p-4 bg-white/10 rounded-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-10 h-10"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
            />
          </svg>
        </div>

        <h2 className="text-xl font-semibold text-white mb-2 text-center">
          Carga de Estudiantes
        </h2>
        <p className="text-sm text-white/60 mb-6 text-center max-w-xs">
          Sube tu archivo .csv con la estructura universitaria correspondiente.
        </p>

        <button
          onClick={seleccionarArchivo}
          disabled={subiendo}
          className={`cursor-pointer flex items-center gap-2 bg-white text-red-600 font-bold px-6 py-3 rounded-xl shadow-md transition-all duration-200 text-lg tracking-wide ${
            subiendo ? "opacity-50 cursor-not-allowed" : "hover:bg-red-50 hover:scale-105 active:scale-95"
          }`}
        >
          {subiendo ? "Procesando..." : "Insertar CSV"}
        </button>

        {subidoConExito && (
          <div className="mt-4 text-sm font-semibold text-emerald-300 bg-emerald-500/20 px-4 py-2 rounded-xl border border-emerald-500/30 text-center animate-fadeIn">
            ¡Todos los registros se subieron a Firebase correctamente! 🎉
          </div>
        )}
      </div>

      {/* Tabla de Vista Previa Ancha */}
      {datos.length > 0 && (
        <div className="w-full bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                Vista Previa de Registros
              </h3>
              <p className="text-xs text-gray-500">Confirma los datos antes de guardarlos de forma permanente.</p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-gray-700 bg-gray-200 px-3 py-1 rounded-full">
                {datos.length} Por subir
              </span>
              
              <button
                onClick={subirAFirebase}
                disabled={subiendo}
                className={`cursor-pointer bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all duration-200 text-sm flex items-center gap-2 ${
                  subiendo ? "bg-emerald-400 cursor-not-allowed" : "hover:bg-emerald-700 hover:scale-105 active:scale-95"
                }`}
              >
                {subiendo ? "Guardando datos..." : "Confirmar y Guardar en Firebase"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {/* 🚀 Ajustamos min-w a 1100px para que las columnas no se solapen en pantallas pequeñas */}
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="bg-gray-800 text-white text-xs font-semibold uppercase tracking-wider">
                  <th className="px-3 py-3.5">Nombre</th>
                  <th className="px-3 py-3.5">Apellido</th>
                  <th className="px-3 py-3.5">Correo</th>
                  <th className="px-3 py-3.5 w-16">Edad</th>
                  <th className="px-3 py-3.5 w-24">Sexo</th>
                  <th className="px-3 py-3.5">Teléfono</th>
                  <th className="px-3 py-3.5">Dirección</th>
                  <th className="px-3 py-3.5">Universidad</th>
                  <th className="px-3 py-3.5 w-20 text-center">Semestre</th>
                  <th className="px-3 py-3.5 w-28">Jornada</th>
                  {/* Espacio reservado para simular las 11 columnas simétricas a la de Consulta */}
                  <th className="px-4 py-3.5 text-center w-28">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {datos.map((estudiante, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150 odd:bg-white even:bg-gray-50/50">
                    <td className="px-3 py-3 font-medium text-gray-900 whitespace-nowrap">{estudiante.nombre}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{estudiante.apellido}</td>
                    <td className="px-3 py-3 text-blue-600 break-all">{estudiante.correo}</td>
                    <td className="px-3 py-3">{estudiante.edad}</td>
                    <td className="px-3 py-3">{estudiante.sexo}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{estudiante.telefono}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{estudiante.direccion}</td>
                    <td className="px-3 py-3 font-semibold text-gray-600 whitespace-nowrap">{estudiante.universidad}</td>
                    <td className="px-3 py-3 text-center">
                      <span className="bg-gray-100 text-gray-800 px-2.5 py-0.5 rounded-full font-bold">
                        {estudiante.semestre}°
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold whitespace-nowrap ${
                        estudiante.jornada === 'Diurna' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                      }`}>
                        {estudiante.jornada}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className="text-xs bg-blue-50 text-blue-600 font-semibold px-2 py-1 rounded">
                        Listo para subir
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CargarCSV;