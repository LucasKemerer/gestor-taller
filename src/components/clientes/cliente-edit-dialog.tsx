"use client";

import { ResponsiveDialog } from "@/components/shared/responsive-dialog";
import { ClienteForm } from "./cliente-form";
import { modificarCliente } from "@/lib/api/clientes";
import type { ClienteDetalle } from "@/types/cliente";

interface ClienteEditDialogProps {
  cliente: ClienteDetalle;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: () => void;
}

export function ClienteEditDialog({ cliente, open, onOpenChange, onUpdated }: ClienteEditDialogProps) {
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Editar cliente"
      description="Modificá los datos de contacto."
    >
      <ClienteForm
        defaultValues={{
          nombre: cliente.nombre,
          apellido: cliente.apellido,
          telefono: cliente.telefono,
        }}
        submitLabel="Guardar cambios"
        onSave={async (values) => {
          await modificarCliente(cliente.id, values);
          onUpdated();
          onOpenChange(false);
        }}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveDialog>
  );
}