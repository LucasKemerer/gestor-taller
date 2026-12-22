import { parsePhoneNumberFromString } from "libphonenumber-js";
import { AppError } from "./app-error";
import { soloDigitos } from "./text";

interface OpcionesTelefono {
  // true cuando el número viene de Telegram (siempre trae código de país, aunque falte el '+').
  conCodigoPais?: boolean;
}

export function normalizarTelefono(
  raw: string,
  opciones: OpcionesTelefono = {},
): string {
  const limpio = raw.trim();
  if (!limpio) {
    throw new AppError(400, "VALIDACION", "Revisá los datos ingresados.", {
      telefono: "Ingresá un teléfono",
    });
  }

  const digitos = soloDigitos(limpio);
  if (!digitos) {
    throw new AppError(400, "VALIDACION", "Revisá los datos ingresados.", {
      telefono: "Teléfono inválido",
    });
  }

  let candidato = limpio;
  if (!limpio.startsWith("+")) {
    if (opciones.conCodigoPais) {
      // Telegram manda 549..., 598..., 55..., etc. sin el '+' inicial.
      candidato = `+${digitos}`;
    } else if (digitos.startsWith("54") && digitos.length >= 12) {
      // En la web también aceptamos 549... o 54... sin el '+'.
      candidato = `+${digitos}`;
    }
  }

  const parsed = parsePhoneNumberFromString(candidato, "AR");

  if (!parsed || !parsed.isValid()) {
    throw new AppError(400, "VALIDACION", "Revisá los datos ingresados.", {
      telefono: "Teléfono inválido",
    });
  }

  // Regla de equipo: los números argentinos se normalizan siempre como celular (+549...).
  // Los internacionales (+598, +55, etc.) se devuelven tal cual en formato E.164.
  if (parsed.country === "AR" && !parsed.nationalNumber.startsWith("9")) {
    const celularAr = parsePhoneNumberFromString(
      `+549${parsed.nationalNumber}`,
      "AR",
    );
    if (!celularAr || !celularAr.isValid()) {
      throw new AppError(400, "VALIDACION", "Revisá los datos ingresados.", {
        telefono: "Teléfono inválido",
      });
    }
    return celularAr.number;
  }

  return parsed.number;
}
