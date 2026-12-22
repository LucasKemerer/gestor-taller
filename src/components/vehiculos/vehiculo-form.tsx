
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CarFront, Save, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

import {
  vehiculoSchema,
  type VehiculoFormValues,
} from "@/lib/schemas/vehiculo";

interface VehiculoFormProps {
  defaultValues?: VehiculoFormValues;
  submitLabel?: string;
  onSave: (values: VehiculoFormValues) => Promise<void>;
  onCancel: () => void;
}

const TIPOS_VEHICULO = [
  "moto",
  "auto",
  "camioneta",
  "utilitario",
  "camion",
  "maquinaria agricola",
];

export function VehiculoForm({
  defaultValues,
  submitLabel = "Guardar vehículo",
  onSave,
  onCancel,
}: VehiculoFormProps) {
  const form = useForm<VehiculoFormValues>({
    resolver: zodResolver(vehiculoSchema),
    defaultValues: defaultValues ?? {
      patente: "",
      marca: "",
      modelo: "",
      tipoVehiculo: "auto",
    },
  });

  async function handleSubmit(values: VehiculoFormValues) {
    try {
      await onSave(values);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error al guardar el vehículo.";

      if (message.toLowerCase().includes("patente")) {
        form.setError("patente", { message });
      } else {
        toast.error(message);
      }
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-4"
      >
        <FormField
          control={form.control}
          name="patente"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Patente</FormLabel>
              <div className="relative">
                <CarFront className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tertiary" />
                <FormControl>
                  <Input
                    className="p-6 pl-10 uppercase"
                    placeholder="AB123CD"
                    maxLength={8}
                    autoComplete="off"
                    {...field}
                    onChange={(event) =>
                      field.onChange(event.target.value.toUpperCase())
                    }
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="marca"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Marca</FormLabel>
              <FormControl>
                <Input
                  className="p-6"
                  placeholder="Ej. Toyota"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="modelo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Modelo</FormLabel>
              <FormControl>
                <Input
                  className="p-6"
                  placeholder="Ej. Corolla"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tipoVehiculo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de vehículo</FormLabel>
              <FormControl>
                <select
                  {...field}
                  className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {TIPOS_VEHICULO.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
                    </option>
                  ))}
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="w-full p-6 bg-primary hover:bg-primary-strong"
          >
            <Save />
            {form.formState.isSubmitting ? "Guardando..." : submitLabel}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full p-6"
            onClick={onCancel}
            disabled={form.formState.isSubmitting}
          >
            <X />
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}
