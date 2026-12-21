-- CreateTable
CREATE TABLE "Cliente" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "apellido" VARCHAR(255) NOT NULL,
    "telefono" VARCHAR(255) NOT NULL,
    "telegram_chat_id" VARCHAR(255),
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehiculo" (
    "id" SERIAL NOT NULL,
    "patente" VARCHAR(255) NOT NULL,
    "marca" VARCHAR(255) NOT NULL,
    "modelo" VARCHAR(255) NOT NULL,
    "tipo_vehiculo" VARCHAR(255) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Vehiculo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Servicio" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "categoria" VARCHAR(255) NOT NULL,
    "materiales_sugerido" DECIMAL(12,2) NOT NULL,
    "mano_obra_sugerido" DECIMAL(12,2) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TipoEstado" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "es_espera" BOOLEAN NOT NULL DEFAULT false,
    "permite_editar_importes" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TipoEstado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EtapaServicio" (
    "id" SERIAL NOT NULL,
    "servicio_id" INTEGER NOT NULL,
    "tipo_estado_id" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL,
    "duracion_semilla_hs" DECIMAL(8,2),

    CONSTRAINT "EtapaServicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequisitoEtapa" (
    "id" SERIAL NOT NULL,
    "etapa_servicio_id" INTEGER NOT NULL,
    "tipo_recurso_id" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,

    CONSTRAINT "RequisitoEtapa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Repuesto" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "unidad" VARCHAR(255) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Repuesto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TipoRecurso" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "es_espacio" BOOLEAN NOT NULL,

    CONSTRAINT "TipoRecurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recurso" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "tipo_recurso_id" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Recurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HorarioTaller" (
    "id" SERIAL NOT NULL,
    "dia_semana" INTEGER NOT NULL,
    "hora_desde" TIME NOT NULL,
    "hora_hasta" TIME NOT NULL,

    CONSTRAINT "HorarioTaller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiaNoLaborable" (
    "id" SERIAL NOT NULL,
    "fecha_desde" DATE NOT NULL,
    "fecha_hasta" DATE NOT NULL,
    "motivo" TEXT,

    CONSTRAINT "DiaNoLaborable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Turno" (
    "id" SERIAL NOT NULL,
    "cliente_id" INTEGER NOT NULL,
    "origen" VARCHAR(255) NOT NULL,
    "estado" VARCHAR(255) NOT NULL,
    "tipo_vehiculo" VARCHAR(255) NOT NULL,
    "inicio_programado" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Turno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DetalleServicioTurno" (
    "id" SERIAL NOT NULL,
    "turno_id" INTEGER NOT NULL,
    "servicio_id" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL,

    CONSTRAINT "DetalleServicioTurno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReservaRecurso" (
    "id" SERIAL NOT NULL,
    "turno_id" INTEGER NOT NULL,
    "recurso_id" INTEGER NOT NULL,
    "etapa_servicio_id" INTEGER NOT NULL,
    "inicio" TIMESTAMPTZ(3) NOT NULL,
    "fin" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ReservaRecurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrdenTrabajo" (
    "id" SERIAL NOT NULL,
    "cliente_id" INTEGER NOT NULL,
    "turno_id" INTEGER NOT NULL,
    "vehiculo_id" INTEGER NOT NULL,
    "token_seguimiento" VARCHAR(255) NOT NULL,
    "fecha_ingreso" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_egreso" TIMESTAMPTZ(3),

    CONSTRAINT "OrdenTrabajo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DetalleServicioOT" (
    "id" SERIAL NOT NULL,
    "orden_trabajo_id" INTEGER NOT NULL,
    "servicio_id" INTEGER NOT NULL,
    "importe_materiales" DECIMAL(12,2) NOT NULL,
    "importe_mano_obra" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "DetalleServicioOT_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistorialEstadoOT" (
    "id" SERIAL NOT NULL,
    "orden_trabajo_id" INTEGER NOT NULL,
    "tipo_estado_id" INTEGER NOT NULL,
    "etapa_servicio_id" INTEGER,
    "usuario_id" INTEGER NOT NULL,
    "fecha_inicio" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_fin" TIMESTAMPTZ(3),
    "observacion" TEXT,

    CONSTRAINT "HistorialEstadoOT_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DetalleRepuestoOT" (
    "id" SERIAL NOT NULL,
    "orden_trabajo_id" INTEGER NOT NULL,
    "repuesto_id" INTEGER NOT NULL,
    "cantidad" DECIMAL(10,2) NOT NULL,
    "importe" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "DetalleRepuestoOT_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InspeccionIngreso" (
    "id" SERIAL NOT NULL,
    "orden_trabajo_id" INTEGER NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "kilometraje" INTEGER NOT NULL,
    "nivel_combustible" VARCHAR(255) NOT NULL,
    "danos_carroceria" TEXT,
    "danos_cristales" TEXT,
    "pertenencias_declaradas" TEXT,
    "url_fotos_inspeccion" VARCHAR(255) NOT NULL,
    "rueda_auxilio_presente" INTEGER NOT NULL,
    "firma_conformidad_cliente" BOOLEAN NOT NULL,
    "fecha_inspeccion" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InspeccionIngreso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_telefono_key" ON "Cliente"("telefono");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_telegram_chat_id_key" ON "Cliente"("telegram_chat_id");

-- CreateIndex
CREATE UNIQUE INDEX "Vehiculo_patente_key" ON "Vehiculo"("patente");

-- CreateIndex
CREATE UNIQUE INDEX "TipoEstado_nombre_key" ON "TipoEstado"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "EtapaServicio_servicio_id_orden_key" ON "EtapaServicio"("servicio_id", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "RequisitoEtapa_etapa_servicio_id_tipo_recurso_id_key" ON "RequisitoEtapa"("etapa_servicio_id", "tipo_recurso_id");

-- CreateIndex
CREATE UNIQUE INDEX "TipoRecurso_nombre_key" ON "TipoRecurso"("nombre");

-- CreateIndex
CREATE INDEX "HorarioTaller_dia_semana_idx" ON "HorarioTaller"("dia_semana");

-- CreateIndex
CREATE INDEX "Turno_estado_inicio_programado_idx" ON "Turno"("estado", "inicio_programado");

-- CreateIndex
CREATE UNIQUE INDEX "DetalleServicioTurno_turno_id_orden_key" ON "DetalleServicioTurno"("turno_id", "orden");

-- CreateIndex
CREATE INDEX "ReservaRecurso_recurso_id_inicio_fin_idx" ON "ReservaRecurso"("recurso_id", "inicio", "fin");

-- CreateIndex
CREATE INDEX "ReservaRecurso_turno_id_idx" ON "ReservaRecurso"("turno_id");

-- CreateIndex
CREATE UNIQUE INDEX "OrdenTrabajo_turno_id_key" ON "OrdenTrabajo"("turno_id");

-- CreateIndex
CREATE UNIQUE INDEX "OrdenTrabajo_token_seguimiento_key" ON "OrdenTrabajo"("token_seguimiento");

-- CreateIndex
CREATE INDEX "OrdenTrabajo_cliente_id_idx" ON "OrdenTrabajo"("cliente_id");

-- CreateIndex
CREATE INDEX "OrdenTrabajo_vehiculo_id_idx" ON "OrdenTrabajo"("vehiculo_id");

-- CreateIndex
CREATE INDEX "OrdenTrabajo_fecha_egreso_idx" ON "OrdenTrabajo"("fecha_egreso");

-- CreateIndex
CREATE INDEX "HistorialEstadoOT_orden_trabajo_id_fecha_fin_idx" ON "HistorialEstadoOT"("orden_trabajo_id", "fecha_fin");

-- CreateIndex
CREATE INDEX "HistorialEstadoOT_etapa_servicio_id_idx" ON "HistorialEstadoOT"("etapa_servicio_id");

-- CreateIndex
CREATE UNIQUE INDEX "InspeccionIngreso_orden_trabajo_id_key" ON "InspeccionIngreso"("orden_trabajo_id");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- AddForeignKey
ALTER TABLE "EtapaServicio" ADD CONSTRAINT "EtapaServicio_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "Servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EtapaServicio" ADD CONSTRAINT "EtapaServicio_tipo_estado_id_fkey" FOREIGN KEY ("tipo_estado_id") REFERENCES "TipoEstado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequisitoEtapa" ADD CONSTRAINT "RequisitoEtapa_etapa_servicio_id_fkey" FOREIGN KEY ("etapa_servicio_id") REFERENCES "EtapaServicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequisitoEtapa" ADD CONSTRAINT "RequisitoEtapa_tipo_recurso_id_fkey" FOREIGN KEY ("tipo_recurso_id") REFERENCES "TipoRecurso"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recurso" ADD CONSTRAINT "Recurso_tipo_recurso_id_fkey" FOREIGN KEY ("tipo_recurso_id") REFERENCES "TipoRecurso"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Turno" ADD CONSTRAINT "Turno_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleServicioTurno" ADD CONSTRAINT "DetalleServicioTurno_turno_id_fkey" FOREIGN KEY ("turno_id") REFERENCES "Turno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleServicioTurno" ADD CONSTRAINT "DetalleServicioTurno_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "Servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaRecurso" ADD CONSTRAINT "ReservaRecurso_turno_id_fkey" FOREIGN KEY ("turno_id") REFERENCES "Turno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaRecurso" ADD CONSTRAINT "ReservaRecurso_recurso_id_fkey" FOREIGN KEY ("recurso_id") REFERENCES "Recurso"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaRecurso" ADD CONSTRAINT "ReservaRecurso_etapa_servicio_id_fkey" FOREIGN KEY ("etapa_servicio_id") REFERENCES "EtapaServicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrdenTrabajo" ADD CONSTRAINT "OrdenTrabajo_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrdenTrabajo" ADD CONSTRAINT "OrdenTrabajo_turno_id_fkey" FOREIGN KEY ("turno_id") REFERENCES "Turno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrdenTrabajo" ADD CONSTRAINT "OrdenTrabajo_vehiculo_id_fkey" FOREIGN KEY ("vehiculo_id") REFERENCES "Vehiculo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleServicioOT" ADD CONSTRAINT "DetalleServicioOT_orden_trabajo_id_fkey" FOREIGN KEY ("orden_trabajo_id") REFERENCES "OrdenTrabajo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleServicioOT" ADD CONSTRAINT "DetalleServicioOT_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "Servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialEstadoOT" ADD CONSTRAINT "HistorialEstadoOT_orden_trabajo_id_fkey" FOREIGN KEY ("orden_trabajo_id") REFERENCES "OrdenTrabajo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialEstadoOT" ADD CONSTRAINT "HistorialEstadoOT_tipo_estado_id_fkey" FOREIGN KEY ("tipo_estado_id") REFERENCES "TipoEstado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialEstadoOT" ADD CONSTRAINT "HistorialEstadoOT_etapa_servicio_id_fkey" FOREIGN KEY ("etapa_servicio_id") REFERENCES "EtapaServicio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialEstadoOT" ADD CONSTRAINT "HistorialEstadoOT_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleRepuestoOT" ADD CONSTRAINT "DetalleRepuestoOT_orden_trabajo_id_fkey" FOREIGN KEY ("orden_trabajo_id") REFERENCES "OrdenTrabajo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleRepuestoOT" ADD CONSTRAINT "DetalleRepuestoOT_repuesto_id_fkey" FOREIGN KEY ("repuesto_id") REFERENCES "Repuesto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InspeccionIngreso" ADD CONSTRAINT "InspeccionIngreso_orden_trabajo_id_fkey" FOREIGN KEY ("orden_trabajo_id") REFERENCES "OrdenTrabajo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InspeccionIngreso" ADD CONSTRAINT "InspeccionIngreso_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Garantía de no solapamiento de reservas por recurso (regla inviolable del motor)
-- Se usa intervalo semiabierto '[)' para que una etapa que termina 14:36 no choque con la siguiente que arranca 14:36.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "ReservaRecurso"
  ADD CONSTRAINT "reserva_recurso_rango_valido" CHECK (fin > inicio);

ALTER TABLE "ReservaRecurso"
  ADD CONSTRAINT "reserva_recurso_sin_solapamiento"
  EXCLUDE USING gist (
    recurso_id WITH =,
    tstzrange(inicio, fin, '[)') WITH &&
  );

-- Garantía de un único estado vigente (fecha_fin IS NULL) por OrdenTrabajo
CREATE UNIQUE INDEX "historial_estado_ot_unico_vigente"
  ON "HistorialEstadoOT" (orden_trabajo_id)
  WHERE fecha_fin IS NULL;

-- Validaciones básicas de integridad en base de datos
ALTER TABLE "HistorialEstadoOT"
  ADD CONSTRAINT "historial_estado_fechas_validas"
  CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio);

ALTER TABLE "HorarioTaller"
  ADD CONSTRAINT "horario_taller_dia_valido" CHECK (dia_semana BETWEEN 0 AND 6),
  ADD CONSTRAINT "horario_taller_rango_valido" CHECK (hora_hasta > hora_desde);

ALTER TABLE "DiaNoLaborable"
  ADD CONSTRAINT "dia_no_laborable_rango_valido" CHECK (fecha_hasta >= fecha_desde);

ALTER TABLE "EtapaServicio"
  ADD CONSTRAINT "etapa_servicio_semilla_positiva"
  CHECK (duracion_semilla_hs IS NULL OR duracion_semilla_hs > 0);

ALTER TABLE "RequisitoEtapa"
  ADD CONSTRAINT "requisito_etapa_cantidad_positiva" CHECK (cantidad > 0);

ALTER TABLE "Servicio"
  ADD CONSTRAINT "servicio_importes_no_negativos"
  CHECK (materiales_sugerido >= 0 AND mano_obra_sugerido >= 0);

ALTER TABLE "DetalleServicioOT"
  ADD CONSTRAINT "detalle_servicio_ot_importes_no_negativos"
  CHECK (importe_materiales >= 0 AND importe_mano_obra >= 0);

ALTER TABLE "DetalleRepuestoOT"
  ADD CONSTRAINT "detalle_repuesto_ot_valores_validos"
  CHECK (cantidad > 0 AND importe >= 0);

ALTER TABLE "InspeccionIngreso"
  ADD CONSTRAINT "inspeccion_valores_no_negativos"
  CHECK (kilometraje >= 0 AND rueda_auxilio_presente >= 0);