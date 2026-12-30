"use client";

import { ResponsiveDialog } from "@/components/shared/responsive-dialog";
import { ClienteForm } from "./cliente-form"; // ajustá el import al nombre real de tu archivo
import type { ClienteCreado } from "@/types/cliente";
import { crearCliente } from "@/lib/api/clientes";

interface ClienteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (cliente: ClienteCreado) => void;
}

export function ClienteFormDialog({ open, onOpenChange, onCreated }: ClienteFormDialogProps) {
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Alta de cliente"
      description="Nombre y teléfono de contacto."
    >
      <ClienteForm
        onSave={async (values) => {
          const creado = await crearCliente(values);
          onCreated(creado);
          onOpenChange(false);
        }}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveDialog>
  );
}