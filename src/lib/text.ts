export function compacto(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, "").toUpperCase();
}
