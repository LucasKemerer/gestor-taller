"use client";

import { useState, type MouseEvent } from "react";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  // Debe manejar sus propios errores (toast, etc.). Si lanza, el diálogo queda abierto.
  onConfirm: () => Promise<void>;
}

export function ConfirmDialog({
  open, onOpenChange, title, description, confirmLabel, onConfirm,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);

  async function handleConfirm(e: MouseEvent) {
    // La razón del e.preventDefault(): AlertDialogAction está pensado para acciones instantáneas y cierra el diálogo apenas lo clickeás. 
    // Una baja es un pedido que tarda y puede fallar; si se cerrara antes de terminar, no podrías mostrar el estado "procesando" 
    // ni dejarlo abierto ante un error.
    e.preventDefault(); // AlertDialogAction se cierra solo al click; cerramos nosotros al terminar
    setPending(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      // el que llama muestra el error; el diálogo queda abierto para reintentar
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={handleConfirm}
            className="bg-primary-strong text-white hover:bg-primary-strong/90"
          >
            {pending ? "Procesando..." : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}