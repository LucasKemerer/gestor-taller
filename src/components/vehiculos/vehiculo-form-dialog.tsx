
"use client";

import { ResponsiveDialog } from "@/components/shared/responsive-dialog";
import { VehiculoForm } from "./vehiculo-form";
import type { VehiculoResumen } from "@/types/vehiculo";
import {
  crearVehiculo,
  modificarVehiculo,
} from "@/lib/api/vehiculos";

interface VehiculoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehiculo?: VehiculoResumen | null;
  onSaved: (vehiculo: VehiculoResumen) => void;
}

export function VehiculoFormDialog({
  open,
  onOpenChange,
  vehiculo,
  onSaved,
}: VehiculoFormDialogProps) {
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={vehiculo ? "Editar vehículo" : "Nuevo vehículo"}
      description="Completá los datos del vehículo."
    >
      <VehiculoForm
        key={vehiculo?.id ?? "nuevo"}
        defaultValues={
          vehiculo
            ? {
                patente: vehiculo.patente,
                marca: vehiculo.marca,
                modelo: vehiculo.modelo,
                tipoVehiculo: vehiculo.tipoVehiculo,
              }
            : undefined
        }
        submitLabel={
          vehiculo ? "Guardar cambios" : "Registrar vehículo"
        }
        onSave={async (values) => {
          const guardado = vehiculo
            ? await modificarVehiculo(vehiculo.id, values)
            : await crearVehiculo(values);

          onSaved(guardado);
          onOpenChange(false);
        }}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveDialog>
  );
}
