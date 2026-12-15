"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import type { VehiculoResumen } from "@/types/vehiculo";
import { crearVehiculo, modificarVehiculo, type VehiculoInput } from "@/lib/api/vehiculos";

// Valores propuestos: confirmar con el grupo/taller antes de fijarlos como definitivos.
const TIPOS_VEHICULO = ["auto", "camioneta", "utilitario", "moto"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehiculo?: VehiculoResumen | null;
  onSaved: (vehiculo: VehiculoResumen) => void;
}

export function VehiculoFormDialog({ open, onOpenChange, vehiculo, onSaved }: Props) {
  const [values, setValues] = useState<VehiculoInput>({
    patente: "", marca: "", modelo: "", tipoVehiculo: "auto",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setValues(vehiculo
        ? {
            patente: vehiculo.patente,
            marca: vehiculo.marca,
            modelo: vehiculo.modelo,
            tipoVehiculo: vehiculo.tipoVehiculo,
          }
        : { patente: "", marca: "", modelo: "", tipoVehiculo: "auto" });
    }
    setError("");
  }, [open, vehiculo]);

  function update(field: keyof VehiculoInput, value: string) {
    setValues((current) => ({
      ...current,
      [field]: field === "patente" ? value.toUpperCase() : value,
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      ...values,
      patente: values.patente.replace(/\s+/g, "").toUpperCase(),
      marca: values.marca.trim(),
      modelo: values.modelo.trim(),
    };

    if (!input.patente || !input.marca || !input.modelo || !input.tipoVehiculo) {
      setError("Completá todos los campos.");
      return;
    }
    if (!/^[A-Z0-9]{6,7}$/.test(input.patente)) {
      setError("Ingresá una patente válida de 6 o 7 caracteres, sin espacios.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const result = vehiculo
        ? await modificarVehiculo(vehiculo.id, input)
        : await crearVehiculo(input);
      onSaved(result);
      toast.success(vehiculo ? "Vehículo actualizado." : "Vehículo registrado.");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el vehículo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{vehiculo ? "Editar vehículo" : "Nuevo vehículo"}</DialogTitle>
          <DialogDescription>Completá los datos del vehículo.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="vehiculo-patente">Patente</label>
            <Input
              id="vehiculo-patente"
              value={values.patente}
              onChange={(event) => update("patente", event.target.value)}
              placeholder="AB123CD"
              maxLength={8}
              autoComplete="off"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="vehiculo-marca">Marca</label>
            <Input id="vehiculo-marca" value={values.marca} onChange={(event) => update("marca", event.target.value)} placeholder="Toyota" />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="vehiculo-modelo">Modelo</label>
            <Input id="vehiculo-modelo" value={values.modelo} onChange={(event) => update("modelo", event.target.value)} placeholder="Corolla" />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="vehiculo-tipo">Tipo de vehículo</label>
            <select
              id="vehiculo-tipo"
              value={values.tipoVehiculo}
              onChange={(event) => update("tipoVehiculo", event.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Seleccionar tipo</option>
              {TIPOS_VEHICULO.map((tipo) => (
                <option key={tipo} value={tipo}>{tipo.charAt(0).toUpperCase() + tipo.slice(1)}</option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">Valores propuestos, pendientes de confirmación con el grupo.</p>
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              <X className="mr-2 h-4 w-4" />Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Guardando..." : vehiculo ? "Guardar cambios" : "Registrar vehículo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
