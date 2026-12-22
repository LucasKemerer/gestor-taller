import type { VehiculoResumen } from "@/types/vehiculo";
import { compacto } from "@/lib/text";

export interface VehiculoInput {
  patente: string;
  marca: string;
  modelo: string;
  tipoVehiculo: string;
}

export interface VehiculoDetalle extends VehiculoResumen {
  historial: {
    id: number;
    fechaIngreso: string;
    fechaEgreso: string | null;
    estado: string;
    servicios: string[];
  }[];
}

export type FiltroVehiculos = "todos" | "taller" | "sinActividad";

// Datos de demostración. Se reemplazarán por fetch cuando esté disponible el backend.
const vehiculos: VehiculoDetalle[] = [
  {
    id: 1, patente: "AB123CD", marca: "Toyota", modelo: "Corolla", tipoVehiculo: "auto",
    enTaller: true, ordenEnCursoId: 1042, ultimoEgreso: null,
    historial: [{ id: 1042, fechaIngreso: "2026-12-10T12:00:00.000Z", fechaEgreso: null, estado: "En reparación", servicios: ["Chapa", "Pintura"] }],
  },
  {
    id: 2, patente: "AE456FG", marca: "Ford", modelo: "Ranger", tipoVehiculo: "camioneta",
    enTaller: false, ordenEnCursoId: null, ultimoEgreso: "2026-11-20T12:00:00.000Z",
    historial: [{ id: 1031, fechaIngreso: "2026-11-12T12:00:00.000Z", fechaEgreso: "2026-11-20T12:00:00.000Z", estado: "Entregado", servicios: ["Pintura"] }],
  },
  {
    id: 3, patente: "AC789HI", marca: "Volkswagen", modelo: "Gol Trend", tipoVehiculo: "auto",
    enTaller: false, ordenEnCursoId: null, ultimoEgreso: null, historial: [],
  },
];
let nextId = 4;
const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

export async function listarVehiculos(filtro: FiltroVehiculos = "todos", q = "") {
  await delay();
  const query = compacto(q.trim());
  const activos = vehiculos;
  const filtrados = activos.filter((v) => {
    const coincide = !query || compacto(`${v.patente} ${v.marca} ${v.modelo} ${v.tipoVehiculo}`).includes(query);
    const estado = filtro === "todos" || (filtro === "taller" ? v.enTaller : !v.enTaller && v.ultimoEgreso === null);
    return coincide && estado;
  });
  return {
    items: filtrados.map(({ historial: _historial, ...v }) => v),
    conteos: {
      todos: activos.length,
      taller: activos.filter((v) => v.enTaller).length,
      sinActividad: activos.filter((v) => !v.enTaller && !v.ultimoEgreso).length,
    },
  };
}

export async function obtenerVehiculo(id: number): Promise<VehiculoDetalle> {
  await delay();
  const vehiculo = vehiculos.find((v) => v.id === id);
  if (!vehiculo) throw new Error("No encontramos el vehículo solicitado.");
  return structuredClone(vehiculo);
}

export async function crearVehiculo(input: VehiculoInput): Promise<VehiculoResumen> {
  await delay();
  const patente = input.patente.replace(/\s+/g, "").toUpperCase();
  if (vehiculos.some((v) => compacto(v.patente) === compacto(patente))) {
    throw new Error("Ya existe un vehículo registrado con esa patente.");
  }
  const creado: VehiculoDetalle = {
    ...input, patente, id: nextId++, enTaller: false, ordenEnCursoId: null, ultimoEgreso: null, historial: [],
  };
  vehiculos.unshift(creado);
  const { historial: _historial, ...resumen } = creado;
  return resumen;
}

export async function modificarVehiculo(id: number, input: VehiculoInput): Promise<VehiculoResumen> {
  await delay();
  const vehiculo = vehiculos.find((v) => v.id === id);
  if (!vehiculo) throw new Error("No encontramos el vehículo.");
  const patente = input.patente.replace(/\s+/g, "").toUpperCase();
  if (vehiculos.some((v) => v.id !== id && compacto(v.patente) === compacto(patente))) {
    throw new Error("Ya existe otro vehículo con esa patente.");
  }
  Object.assign(vehiculo, input, { patente });
  const { historial: _historial, ...resumen } = vehiculo;
  return resumen;
}

export async function darDeBajaVehiculo(id: number): Promise<void> {
  await delay();
  const index = vehiculos.findIndex((v) => v.id === id);
  if (index < 0) throw new Error("No encontramos el vehículo.");
  if (vehiculos[index].enTaller) throw new Error("No se puede dar de baja un vehículo con una orden abierta.");
  // Simula baja lógica: en producción el backend marcará activo=false.
  vehiculos.splice(index, 1);
}
