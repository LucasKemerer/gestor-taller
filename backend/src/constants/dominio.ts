export const TIPOS_VEHICULO = [
  "moto",
  "auto",
  "camioneta",
  "utilitario",
  "pesado",
] as const;
export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number];

export const ESTADOS_TURNO = [
  "pendiente",
  "confirmado",
  "rechazado",
  "cancelado",
] as const;
export type EstadoTurno = (typeof ESTADOS_TURNO)[number];

export const ORIGENES_TURNO = ["bot", "web"] as const;
export type OrigenTurno = (typeof ORIGENES_TURNO)[number];

export const CATEGORIAS_SERVICIO = [
  "chapa",
  "pintura",
  "detailing",
  "general",
] as const;
export type CategoriaServicio = (typeof CATEGORIAS_SERVICIO)[number];

export const ESTADOS_INICIALES = [
  { nombre: "Presupuestada", esEspera: true, permiteEditarImportes: true },
  {
    nombre: "Espera de repuestos",
    esEspera: true,
    permiteEditarImportes: false,
  },
  {
    nombre: "Listo para retirar",
    esEspera: true,
    permiteEditarImportes: false,
  },
  { nombre: "En taller", esEspera: false, permiteEditarImportes: false },
  { nombre: "Desarme", esEspera: false, permiteEditarImportes: false },
  { nombre: "Cambio de pieza", esEspera: false, permiteEditarImportes: false },
  {
    nombre: "Chapa y enderezado",
    esEspera: false,
    permiteEditarImportes: false,
  },
  { nombre: "Preparación", esEspera: false, permiteEditarImportes: false },
  { nombre: "Pintura", esEspera: false, permiteEditarImportes: false },
  { nombre: "Secado", esEspera: false, permiteEditarImportes: false },
  {
    nombre: "Armado y terminación",
    esEspera: false,
    permiteEditarImportes: false,
  },
  { nombre: "Entregado", esEspera: false, permiteEditarImportes: false },
  { nombre: "Anulada", esEspera: false, permiteEditarImportes: false },
] as const;

export const ESTADOS_SISTEMA = [
  "Presupuestada",
  "Espera de repuestos",
  "Listo para retirar",
  "En taller",
  "Entregado",
  "Anulada",
] as const;

export const SERVICIOS_ESPECIALES = [
  "Revisión y presupuesto",
  "Trabajo a medida",
] as const;
