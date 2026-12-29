import { z } from "zod";
import { revisarContrasena } from "./cuentas.contrasena.ts";

export type NombreCompleto = { nombre: string; apellidos: string };
/** Lo que se pide a toda persona nueva, entre con contraseña o con Google. */
export type DatosPersonales = NombreCompleto & {
  username: string;
  fechaNacimiento: string;
  codigoDeInvitacion: string;
};
export type DatosDeRegistro = DatosPersonales & { correo: string; contrasena: string };

export const DESTINO_POR_DEFECTO = "/mi-cuenta";
export const ERROR_DE_EDAD = "Para usar Tutorías tenés que haber cumplido 18 años.";
export const ERROR_DE_CORREO = "Revisá el correo: parece que está mal escrito.";

/** Solo acepta páginas de este sitio, para que un enlace manipulado no lleve a otro. */
export function obtenerDestinoSeguro(destinoPedido: string | null) {
  const sitio = "http://sitio.interno";
  if (!destinoPedido || !URL.canParse(destinoPedido, sitio)) return DESTINO_POR_DEFECTO;

  const { origin, pathname, search } = new URL(destinoPedido, sitio);
  // "/a/..//otro.com" se convierte en "//otro.com", que el navegador abre como otro sitio
  const esInterno = origin === sitio && !pathname.startsWith("//");
  return esInterno ? pathname + search : DESTINO_POR_DEFECTO;
}

export function normalizarCorreo(correo: string) {
  // Better Auth usa esta misma regla y falla si recibe un correo que no la cumple
  return z.email().max(254).safeParse(correo.trim().toLowerCase()).data ?? null;
}

export function validarNombreCompleto(datosRecibidos: NombreCompleto) {
  const datos: NombreCompleto = {
    nombre: limpiarEspacios(datosRecibidos.nombre),
    apellidos: limpiarEspacios(datosRecibidos.apellidos),
  };
  if (!tieneLargoDeNombre(datos.nombre)) return { error: "Escribí tu nombre, de 2 a 80 caracteres." };
  if (!tieneLargoDeNombre(datos.apellidos)) return { error: "Escribí tus apellidos, de 2 a 80 caracteres." };
  return { datos };
}

export function validarDatosPersonales(datosRecibidos: DatosPersonales) {
  const { datos: nombreCompleto, error } = validarNombreCompleto(datosRecibidos);
  if (!nombreCompleto) return { error };

  const { fechaNacimiento } = datosRecibidos;
  const username = datosRecibidos.username.trim().toLowerCase();
  if (!/^[a-z0-9._]{3,20}$/.test(username)) {
    return { error: "El nombre de usuario lleva de 3 a 20 letras sin tilde, números, puntos o guiones bajos." };
  }
  if (!esFechaDeNacimientoPosible(fechaNacimiento)) return { error: "Revisá tu fecha de nacimiento." };
  if (!esMayorDeEdad(fechaNacimiento)) return { error: ERROR_DE_EDAD };

  const codigoDeInvitacion = datosRecibidos.codigoDeInvitacion.trim();
  return { datos: { ...nombreCompleto, username, fechaNacimiento, codigoDeInvitacion } };
}

export function validarDatosDeRegistro(datosRecibidos: DatosDeRegistro) {
  const { datos: datosPersonales, error } = validarDatosPersonales(datosRecibidos);
  if (!datosPersonales) return { error };

  const correo = normalizarCorreo(datosRecibidos.correo);
  if (!correo) return { error: ERROR_DE_CORREO };

  const { contrasena } = datosRecibidos;
  const errorDeContrasena = revisarContrasena(contrasena, { ...datosPersonales, correo });
  if (errorDeContrasena) return { error: errorDeContrasena };
  return { datos: { ...datosPersonales, correo, contrasena } };
}

function limpiarEspacios(texto: string) {
  return texto.trim().replace(/\s+/g, " ");
}

function tieneLargoDeNombre(texto: string) {
  return texto.length >= 2 && texto.length <= 80;
}

/** Usa la fecha de Costa Rica: el servidor va adelantado y aceptaría a alguien horas antes de su cumpleaños. */
function esMayorDeEdad(fechaNacimiento: string) {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(new Date()); // AAAA-MM-DD
  const [anio, mesYDia] = [Number(hoy.slice(0, 4)), hoy.slice(4)];
  return fechaNacimiento <= `${anio - 18}${mesYDia}`;
}

function esFechaDeNacimientoPosible(fecha: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const fechaLeida = new Date(`${fecha}T00:00:00Z`);
  // Una fecha inexistente, como 30 de febrero, es inválida o cambia de día al leerla
  const existe = !Number.isNaN(fechaLeida.getTime()) && fechaLeida.toISOString().startsWith(fecha);
  return existe && fecha >= "1900-01-01" && fechaLeida.getTime() < Date.now();
}
