"use client";

import { useParams, useRouter, notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { parseId } from "@/lib/params";
import { obtenerCliente, darDeBajaCliente } from "@/lib/api/clientes";
import { ApiError } from "@/lib/api/api-error";
import { ClienteEditDialog } from "@/components/clientes/cliente-edit-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { ClienteDetalle } from "@/types/cliente";

export default function ClienteDetallePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = parseId(params.id);
  if (id === null) notFound(); // /clientes/abc → 404 en vez de pedir NaN

  // TODO 1: estado de la carga, igual que en la lista:
  //   resultado = { key, status: "ok", data } | { key, status: "error", notFound: boolean } | null
  //   requestKey = `${id}:${refreshKey}` → isLoading y hasError derivados.
  //   Si el error es un ApiError 404, tiene que terminar en notFound().

  const [editOpen, setEditOpen] = useState(false);
  const [bajaOpen, setBajaOpen] = useState(false);

  async function handleBaja() {
    try {
      await darDeBajaCliente(id!);
      toast.success("Cliente dado de baja");
      router.push("/clientes");
    } catch (error) {
      // TODO 2: si es un ApiError 409, mostrar el motivo; otro error, mensaje genérico.
      //         Volvé a lanzar el error para que ConfirmDialog sepa que falló (no cierre).
      throw error;
    }
  }

  // TODO 3: skeleton mientras carga y pantalla de error con "Reintentar" (EmptyState ya existe)

  return (
    <div className="p-4">
        <h1>cargo</h1>
      {/* TODO 4: encabezado: botón volver (router.back), nombre completo,
          badge "Telegram vinculado" si corresponde */}

      {/* TODO 5: datos de contacto (teléfono) + botones "Editar" (setEditOpen) y "Dar de baja" (setBajaOpen) */}

      {/* TODO 6: tres secciones: vehículos, órdenes, turnos próximos.
          Cada una con su EmptyState si la lista viene vacía.
          Por ahora no navegan a ningún lado (esas pantallas todavía no existen). */}

      {/* Montalos cuando ya tengas `cliente` cargado (data) */}
      {/* <ClienteEditDialog cliente={data} open={editOpen} onOpenChange={setEditOpen}
            onUpdated={() => setRefreshKey((k) => k + 1)} /> */}
      <ConfirmDialog
        open={bajaOpen}
        onOpenChange={setBajaOpen}
        title="¿Dar de baja al cliente?"
        description="Dejará de aparecer en el listado. Sus órdenes y su historial se conservan."
        confirmLabel="Dar de baja"
        onConfirm={handleBaja}
      />
    </div>
  );
}