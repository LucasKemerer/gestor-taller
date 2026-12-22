// Reproduce la normalización de texto sin acentos y limpieza de dígitos del front
//  para que el buscador se comporte exactamente igual en el backend.

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function soloDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

export function compacto(texto: string): string {
  return normalizar(texto).replace(/[^a-z0-9]/g, "");
}
