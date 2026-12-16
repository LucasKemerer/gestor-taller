
// "Méndez" -> "mendez": minúsculas y sin acentos
export const normalizar = (s: string): string =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// "+54 9 3434-82" -> "549343482"
export const soloDigitos = (s: string): string =>
  s.replace(/\D/g, "");

// "AB 342 CD" -> "AB342CD"
export const compacto = (
  value: string | null | undefined
): string => {
  return normalizar(value ?? "").replace(/[^a-z0-9]/g, "").toUpperCase();
};
