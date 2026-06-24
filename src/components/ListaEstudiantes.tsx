// src/components/ListaEstudiantes.tsx
import { useEffect, useState } from "react";
import { db } from "../firebase/firebase";
import { collection, onSnapshot, query, orderBy, deleteDoc, doc, updateDoc } from "firebase/firestore";

interface Estudiante {
  id: string;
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

export const ListaEstudiantes = () => {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");

  const [idEditando, setIdEditando] = useState<string | null>(null);
  const [datosEditados, setDatosEditados] = useState<Partial<Estudiante>>({});

  useEffect(() => {
    const q = query(collection(db, "estudiantes"), orderBy("nombre", "asc"));

    const desuscribir = onSnapshot(q, (snapshot) => {
      const listaEstudiantes: Estudiante[] = [];
      snapshot.forEach((doc) => {
        listaEstudiantes.push({
          id: doc.id,
          ...doc.data(),
        } as Estudiante);
      });
      setEstudiantes(listaEstudiantes);
      setCargando(false);
    }, (error) => {
      console.error("Error al consultar Firestore: ", error);
      setCargando(false);
    });

    return () => desuscribir();
  }, []);

  const iniciarEdicion = (estudiante: Estudiante) => {
    setIdEditando(estudiante.id);
    setDatosEditados(estudiante);
  };

  const cancelarEdicion = () => {
    setIdEditando(null);
    setDatosEditados({});
  };

  const manejarCambioInput = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const valorProcesado = (name === "edad" || name === "semestre") ? Number(value) : value;

    setDatosEditados((prev) => ({
      ...prev,
      [name]: valorProcesado,
    }));
  };

  const guardarCambios = async (id: string) => {
    try {
      const estudianteRef = doc(db, "estudiantes", id);
      const { id: _, ...datosAEnviar } = datosEditados as Estudiante;
      await updateDoc(estudianteRef, datosAEnviar);
      setIdEditando(null);
      setDatosEditados({});
    } catch (error) {
      console.error("Error al actualizar el estudiante:", error);
      alert("No se pudieron guardar los cambios.");
    }
  };

  const eliminarEstudiante = async (id: string, nombreCompleto: string) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar a ${nombreCompleto}?`)) {
      try {
        await deleteDoc(doc(db, "estudiantes", id));
      } catch (error) {
        console.error("Error al eliminar:", error);
        alert("No se pudo eliminar el registro.");
      }
    }
  };

  const estudiantesFiltrados = estudiantes.filter((estudiante) => {
    const termino = busqueda.toLowerCase();
    return (
      estudiante.nombre?.toLowerCase().includes(termino) ||
      estudiante.apellido?.toLowerCase().includes(termino) ||
      estudiante.universidad?.toLowerCase().includes(termino)
    );
  });

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-white font-medium animate-pulse">
        <svg className="animate-spin h-8 w-8 text-white mb-3" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <circle className="opacity-75" fill="currentColor" cx="12" cy="12" r="3" />
        </svg>
        Consultando registros en la nube...
      </div>
    );
  }

  return (
    /* 🚀 CAMBIO CLAVE: Cambiado de max-w-6xl a max-w-7xl y px-4 para aprovechar las pantallas anchas */
    <div className="w-full max-w-7xl mx-auto px-4 animate-fadeIn">
      <div className="w-full bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
        
        {/* Encabezado */}
        <div className="bg-gray-50 px-6 py-5 border-b border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Estudiantes en Base de Datos</h3>
            <p className="text-xs text-gray-500 mt-0.5">Sincronizado en tiempo real con Cloud Firestore.</p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <input
              type="text"
              placeholder="Buscar por nombre o universidad..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full md:w-64 px-4 py-2 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 shadow-sm"
            />
            <span className="text-xs font-bold text-red-700 bg-red-100 px-3 py-1.5 rounded-full whitespace-nowrap">
              {estudiantesFiltrados.length} Registrados
            </span>
          </div>
        </div>

        {/* Tabla Ancha */}
        {estudiantesFiltrados.length === 0 ? (
          <div className="p-10 text-center text-gray-500 text-sm">
            No se encontraron registros que coincidan con la búsqueda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* 🚀 Ajustamos el padding de las celdas (px-3) e indicamos que use el ancho mínimo requerido */}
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
                  <th className="px-4 py-3.5 text-center w-28">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {estudiantesFiltrados.map((estudiante) => {
                  const esEditando = idEditando === estudiante.id;

                  return (
                    <tr
                      key={estudiante.id}
                      className={`transition-colors duration-150 ${
                        esEditando ? "bg-blue-50/70" : "odd:bg-white even:bg-gray-50/50 hover:bg-gray-50"
                      }`}
                    >
                      {/* Nombre */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <input type="text" name="nombre" value={datosEditados.nombre || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          <span className="font-medium text-gray-900 whitespace-nowrap">{estudiante.nombre}</span>
                        )}
                      </td>

                      {/* Apellido */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <input type="text" name="apellido" value={datosEditados.apellido || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          <span className="whitespace-nowrap">{estudiante.apellido}</span>
                        )}
                      </td>

                      {/* Correo */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <input type="email" name="correo" value={datosEditados.correo || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          <span className="text-blue-600 break-all">{estudiante.correo}</span>
                        )}
                      </td>

                      {/* Edad */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <input type="number" name="edad" value={datosEditados.edad || 0} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          estudiante.edad
                        )}
                      </td>

                      {/* Sexo */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <select name="sexo" value={datosEditados.sexo || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm">
                            <option value="Masculino">Masculino</option>
                            <option value="Femenino">Femenino</option>
                          </select>
                        ) : (
                          estudiante.sexo
                        )}
                      </td>

                      {/* Teléfono */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        {esEditando ? (
                          <input type="text" name="telefono" value={datosEditados.telefono || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          estudiante.telefono
                        )}
                      </td>

                      {/* Dirección */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        {esEditando ? (
                          <input type="text" name="direccion" value={datosEditados.direccion || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          estudiante.direccion
                        )}
                      </td>

                      {/* Universidad */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <input type="text" name="universidad" value={datosEditados.universidad || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm" />
                        ) : (
                          <span className="font-semibold text-gray-600 whitespace-nowrap">{estudiante.universidad}</span>
                        )}
                      </td>

                      {/* Semestre */}
                      <td className="px-3 py-3 text-center">
                        {esEditando ? (
                          <input type="number" name="semestre" value={datosEditados.semestre || 1} onChange={manejarCambioInput} className="w-14 px-1 py-1 border border-blue-400 rounded bg-white text-center text-sm" />
                        ) : (
                          <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full font-bold">{estudiante.semestre}°</span>
                        )}
                      </td>

                      {/* Jornada */}
                      <td className="px-3 py-3">
                        {esEditando ? (
                          <select name="jornada" value={datosEditados.jornada || ""} onChange={manejarCambioInput} className="w-full px-2 py-1 border border-blue-400 rounded bg-white text-sm">
                            <option value="Diurna">Diurna</option>
                            <option value="Nocturna">Nocturna</option>
                            <option value="Virtual">Virtual</option>
                          </select>
                        ) : (
                          <span className={`px-2 py-0.5 rounded-md text-xs font-bold whitespace-nowrap ${
                            estudiante.jornada === 'Diurna' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                          }`}>{estudiante.jornada}</span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        {esEditando ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => guardarCambios(estudiante.id)}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-2 py-1 rounded text-xs transition-colors cursor-pointer"
                            >
                              Sív
                            </button>
                            <button
                              onClick={cancelarEdicion}
                              className="bg-gray-400 hover:bg-gray-500 text-white font-bold px-2 py-1 rounded text-xs transition-colors cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() => iniciarEdicion(estudiante)}
                              className="text-blue-500 hover:text-blue-700 cursor-pointer p-1 rounded hover:bg-blue-50 transition-colors"
                              title="Editar estudiante"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </button>
                            <button
                              onClick={() => eliminarEstudiante(estudiante.id, `${estudiante.nombre} ${estudiante.apellido}`)}
                              className="text-red-500 hover:text-red-700 cursor-pointer p-1 rounded hover:bg-red-50 transition-colors"
                              title="Eliminar estudiante"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ListaEstudiantes;