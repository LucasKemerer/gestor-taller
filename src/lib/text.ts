// "Méndez" → "mendez": minúsculas y sin acentos
export const normalizar = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// "+54 9 3434-82" → "549343482"
export const soloDigitos = (s: string) => s.replace(/\D/g, "");

// "AB 342 CD" → "ab342cd"
export const compacto = (s: string) => normalizar(s).replace(/[^a-z0-9]/g, "");