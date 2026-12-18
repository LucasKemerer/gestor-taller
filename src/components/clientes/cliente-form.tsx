
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IdCard, Save, X, Phone } from "lucide-react";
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
  clienteSchema,
  type ClienteFormValues,
} from "@/lib/schemas/cliente";

import { ApiError } from "@/lib/api/api-error";

interface ClienteFormProps {
  defaultValues?: ClienteFormValues;
  submitLabel?: string;
  onSave: (values: ClienteFormValues) => Promise<void>;
  onCancel: () => void;
}

export function ClienteForm({
  defaultValues,
  submitLabel = "Guardar cliente",
  onSave,
  onCancel,
}: ClienteFormProps) {
  const form = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    defaultValues: defaultValues ?? {
      nombre: "",
      apellido: "",
      telefono: "",
    },
  });

  async function handleSubmit(values: ClienteFormValues) {
    try {
      await onSave(values);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        form.setError("telefono", {
          message: "Ya existe un cliente con ese teléfono",
        });
      } else {
        toast.error("No se pudo guardar. Intentá de nuevo.");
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
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <div className="relative">
                <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-tertiary" />
                <FormControl>
                  <Input
                    className="p-6 pl-10"
                    placeholder="ej. Carlos"
                    {...field}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="apellido"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Apellido</FormLabel>
              <div className="relative">
                <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-tertiary" />
                <FormControl>
                  <Input
                    className="p-6 pl-10"
                    placeholder="ej. Rodriguez"
                    {...field}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="telefono"
          render={({ field }) => {
            const telefono = String(field.value ?? "");
            const numero = telefono
              .replace(/^\+?549/, "")
              .replace(/\D/g, "");

            return (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>

                <div className="flex">
                  <div className="flex items-center rounded-l-md border border-r-0 bg-muted px-4 text-sm font-semibold text-muted-foreground">
                    +549
                  </div>

                  <FormControl>
                    <Input
                      type="tel"
                      inputMode="numeric"
                      className="rounded-l-none p-6"
                      placeholder="3432345678"
                      value={numero}
                      onChange={(event) => {
                        const digitos = event.target.value.replace(/\D/g, "");

                        field.onChange(
                          digitos ? `+549${digitos}` : "",
                        );
                      }}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  </FormControl>
                </div>

                <FormMessage />
              </FormItem>
            );
          }}
        />

        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="w-full bg-primary p-6 hover:bg-primary-strong"
          >
            <Save /> {submitLabel}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full p-6"
            onClick={onCancel}
          >
            <X /> Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}
