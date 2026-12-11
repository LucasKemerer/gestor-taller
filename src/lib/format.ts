const fecha = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const fechaHora = new Intl.DateTimeFormat("es-AR", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatFecha = (iso: string) => fecha.format(new Date(iso));
export const formatFechaHora = (iso: string) => fechaHora.format(new Date(iso));
