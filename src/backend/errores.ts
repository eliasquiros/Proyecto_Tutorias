/**
 * Describe un error sin los datos que lo causaron.
 * Una consulta fallida trae en su mensaje los valores usados (tokens de sesión, teléfonos), y Better Auth
 * la envuelve en otro error. Por eso se usa solo la causa más profunda.
 */
export function describirErrorSinDatos(error: Error) {
  let causa = error;
  while (causa.cause instanceof Error) causa = causa.cause;

  const lugarDelFallo = error.stack?.split("\n").filter((linea) => linea.trim().startsWith("at ")) ?? [];
  return [causa.message, ...lugarDelFallo].join("\n");
}
