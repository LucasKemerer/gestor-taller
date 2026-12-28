import { PrismaClient } from "@prisma/client";
import { ESTADOS_INICIALES } from "../src/constants/dominio";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

function horaSolo(hhmm: string): Date {
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

async function seedServicio(data: {
  nombre: string;
  categoria: string;
  materialesSugerido: number;
  manoObraSugerido: number;
  etapas: {
    tipoEstadoNombre: string;
    orden: number;
    duracionSemillaHs: number | null;
    requisitos: { tipoRecursoNombre: string; cantidad: number }[];
  }[];
}) {
  const existente = await prisma.servicio.findFirst({
    where: { nombre: data.nombre },
  });
  if (existente) return existente;

  const tiposEstado = await prisma.tipoEstado.findMany();
  const tiposRecurso = await prisma.tipoRecurso.findMany();
  const estadoPorNombre = new Map(tiposEstado.map((e) => [e.nombre, e.id]));
  const recursoTipoPorNombre = new Map(
    tiposRecurso.map((r) => [r.nombre, r.id]),
  );

  return prisma.servicio.create({
    data: {
      nombre: data.nombre,
      categoria: data.categoria,
      materialesSugerido: data.materialesSugerido,
      manoObraSugerido: data.manoObraSugerido,
      etapas: {
        create: data.etapas.map((etapa) => {
          const tipoEstadoId = estadoPorNombre.get(etapa.tipoEstadoNombre);
          if (!tipoEstadoId) {
            throw new Error(
              `TipoEstado no encontrado: ${etapa.tipoEstadoNombre}`,
            );
          }
          return {
            tipoEstadoId,
            orden: etapa.orden,
            duracionSemillaHs: etapa.duracionSemillaHs,
            requisitos: {
              create: etapa.requisitos.map((req) => {
                const tipoRecursoId = recursoTipoPorNombre.get(
                  req.tipoRecursoNombre,
                );
                if (!tipoRecursoId) {
                  throw new Error(
                    `TipoRecurso no encontrado: ${req.tipoRecursoNombre}`,
                  );
                }
                return { tipoRecursoId, cantidad: req.cantidad };
              }),
            },
          };
        }),
      },
    },
  });
}

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin1234";
  const adminPasswordHash = await hashPassword(adminPassword);

  await prisma.usuario.upsert({
    where: { email: "admin@gestortaller.local" },
    update: {},
    create: {
      nombre: "Admin Desarrollo",
      email: "admin@gestortaller.local",
      passwordHash: adminPasswordHash,
      activo: true,
    },
  });

  // 2. Estados base del taller
  for (const estado of ESTADOS_INICIALES) {
    await prisma.tipoEstado.upsert({
      where: { nombre: estado.nombre },
      update: {
        esEspera: estado.esEspera,
        permiteEditarImportes: estado.permiteEditarImportes,
      },
      create: {
        nombre: estado.nombre,
        esEspera: estado.esEspera,
        permiteEditarImportes: estado.permiteEditarImportes,
      },
    });
  }

  // 3. Tipos de recurso y recursos base
  const operarioTipo = await prisma.tipoRecurso.upsert({
    where: { nombre: "Operario" },
    update: { esEspacio: false },
    create: { nombre: "Operario", esEspacio: false },
  });
  const bahiaTipo = await prisma.tipoRecurso.upsert({
    where: { nombre: "Bahía" },
    update: { esEspacio: true },
    create: { nombre: "Bahía", esEspacio: true },
  });
  const cabinaTipo = await prisma.tipoRecurso.upsert({
    where: { nombre: "Cabina de pintura" },
    update: { esEspacio: true },
    create: { nombre: "Cabina de pintura", esEspacio: true },
  });

  const recursosBase = [
    { nombre: "Operario 1", tipoRecursoId: operarioTipo.id },
    { nombre: "Bahía 1", tipoRecursoId: bahiaTipo.id },
    { nombre: "Bahía 2", tipoRecursoId: bahiaTipo.id },
    { nombre: "Bahía 3", tipoRecursoId: bahiaTipo.id },
    { nombre: "Cabina 1", tipoRecursoId: cabinaTipo.id },
  ];

  for (const recurso of recursosBase) {
    const existente = await prisma.recurso.findFirst({
      where: { nombre: recurso.nombre, tipoRecursoId: recurso.tipoRecursoId },
    });
    if (!existente) {
      await prisma.recurso.create({ data: recurso });
    }
  }

  // 4. Horario provisorio: lunes (1) a viernes (5) de 08:00 a 16:00
  const horariosExistentes = await prisma.horarioTaller.count();
  if (horariosExistentes === 0) {
    await prisma.horarioTaller.createMany({
      data: [1, 2, 3, 4, 5].map((diaSemana) => ({
        diaSemana,
        horaDesde: horaSolo("08:00"),
        horaHasta: horaSolo("16:00"),
      })),
    });
  }

  // 5. Servicios de ejemplo alineados al informe (simples, especiales y complejos)
  await seedServicio({
    nombre: "Pulido completo",
    categoria: "detailing",
    materialesSugerido: 25000,
    manoObraSugerido: 80000,
    etapas: [
      {
        tipoEstadoNombre: "En taller",
        orden: 1,
        duracionSemillaHs: 4,
        requisitos: [
          { tipoRecursoNombre: "Bahía", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
    ],
  });

  await seedServicio({
    nombre: "Revisión y presupuesto",
    categoria: "general",
    materialesSugerido: 0,
    manoObraSugerido: 0,
    etapas: [
      {
        tipoEstadoNombre: "En taller",
        orden: 1,
        duracionSemillaHs: 0.5,
        requisitos: [{ tipoRecursoNombre: "Operario", cantidad: 1 }],
      },
    ],
  });

  await seedServicio({
    nombre: "Trabajo a medida",
    categoria: "general",
    materialesSugerido: 0,
    manoObraSugerido: 0,
    etapas: [
      {
        tipoEstadoNombre: "En taller",
        orden: 1,
        duracionSemillaHs: null,
        requisitos: [
          { tipoRecursoNombre: "Bahía", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
    ],
  });

  await seedServicio({
    nombre: "Cambio de puerta",
    categoria: "chapa",
    materialesSugerido: 30000,
    manoObraSugerido: 120000,
    etapas: [
      {
        tipoEstadoNombre: "Cambio de pieza",
        orden: 1,
        duracionSemillaHs: 6,
        requisitos: [
          { tipoRecursoNombre: "Bahía", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
    ],
  });

  await seedServicio({
    nombre: "Reparación de guardabarros",
    categoria: "chapa",
    materialesSugerido: 45000,
    manoObraSugerido: 180000,
    etapas: [
      {
        tipoEstadoNombre: "Chapa y enderezado",
        orden: 1,
        duracionSemillaHs: 12,
        requisitos: [
          { tipoRecursoNombre: "Bahía", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
    ],
  });

  await seedServicio({
    nombre: "Pintura de lateral completo",
    categoria: "pintura",
    materialesSugerido: 150000,
    manoObraSugerido: 280000,
    etapas: [
      {
        tipoEstadoNombre: "Preparación",
        orden: 1,
        duracionSemillaHs: 10,
        requisitos: [
          { tipoRecursoNombre: "Bahía", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
      {
        tipoEstadoNombre: "Pintura",
        orden: 2,
        duracionSemillaHs: 6,
        requisitos: [
          { tipoRecursoNombre: "Cabina de pintura", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
      {
        // Sin Operario: el motor la va a computar en horas reloj
        tipoEstadoNombre: "Secado",
        orden: 3,
        duracionSemillaHs: 8,
        requisitos: [{ tipoRecursoNombre: "Cabina de pintura", cantidad: 1 }],
      },
      {
        tipoEstadoNombre: "Armado y terminación",
        orden: 4,
        duracionSemillaHs: 6,
        requisitos: [
          { tipoRecursoNombre: "Bahía", cantidad: 1 },
          { tipoRecursoNombre: "Operario", cantidad: 1 },
        ],
      },
    ],
  });

  console.log("Seed completado.");
}

main()
  .catch((err) => {
    console.error("Error en seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
