import { env } from "cloudflare:workers";
import { getSessionCookie } from "better-auth/cookies";
import { redirect } from "react-router";
import { auth, PREFIJO_DE_COOKIES } from "./cuentas.auth";
import * as repositorio from "./cuentas.repository";
import {
  normalizarCorreo,
  obtenerDestinoSeguro,
  validarDatosDeContacto,
  validarDatosDeRegistro,
  type DatosDeContacto,
  type DatosDeRegistro,
} from "./cuentas.validacion";

export { obtenerDestinoSeguro };

const DURACION_MINIMA_EN_MS = 1000;
const ERROR_DE_INTENTOS = "Hiciste muchos intentos seguidos. Esperá un minuto y probá de nuevo.";
const ERROR_DE_INVITACION = "Ese código de invitación no existe o ya se usó el máximo de veces.";

/** Iguala la duración de aciertos y errores, para que el tiempo de respuesta no revele el resultado. */
async function conDuracionMinima<Resultado>(operacion: Promise<Resultado>) {
  const espera = new Promise((terminar) => setTimeout(terminar, DURACION_MINIMA_EN_MS));
  const [resultado] = await Promise.allSettled([operacion, espera]);
  if (resultado.status === "rejected") throw resultado.reason;
  return resultado.value;
}

async function superaLimite(solicitud: Request, limitePorCuenta: RateLimit, cuenta: string) {
  const direccionIp = solicitud.headers.get("cf-connecting-ip") ?? "desconocida";
  const limites = await Promise.all([
    limitePorCuenta.limit({ key: cuenta }),
    env.LIMITE_ACCESOS_POR_IP.limit({ key: direccionIp }),
  ]);
  return limites.some((limite) => !limite.success);
}

/** Responde igual si el correo tiene cuenta, si no la tiene o si superó el límite de envíos. */
export async function pedirEnlaceDeAcceso(solicitud: Request, correo: string, volverA: string | null) {
  const correoNormalizado = normalizarCorreo(correo);
  if (!correoNormalizado) return { error: "Revisá el correo: parece que está mal escrito." };

  async function enviarEnlaceSiCorresponde(destinatario: string) {
    if (await superaLimite(solicitud, env.LIMITE_ENLACES_POR_CORREO, destinatario)) return;
    await auth.api.signInMagicLink({
      body: { email: destinatario, metadata: { volverA: obtenerDestinoSeguro(volverA) } },
      headers: solicitud.headers,
    });
  }
  await conDuracionMinima(enviarEnlaceSiCorresponde(correoNormalizado));
  return {};
}

/** Devuelve la cookie de la sesión nueva, o null si el enlace no existe, venció o ya se usó. */
export async function confirmarEnlaceDeAcceso(solicitud: Request, token: string) {
  return obtenerCookiesDeSesion(
    await conDuracionMinima(
      auth.api.magicLinkVerify({ query: { token }, headers: solicitud.headers, asResponse: true }),
    ),
  );
}

/** El error es el mismo si no existe la cuenta, si no tiene contraseña o si está equivocada. */
export async function entrarConContrasena(solicitud: Request, correoOUsername: string, contrasena: string) {
  const identificador = correoOUsername.trim().toLowerCase();
  if (await superaLimite(solicitud, env.LIMITE_ENTRADAS_POR_CUENTA, identificador)) {
    return { error: ERROR_DE_INTENTOS };
  }

  async function comprobarContrasena() {
    const correo = identificador.includes("@")
      ? identificador
      : await repositorio.buscarCorreoPorUsername(identificador);
    return auth.api.signInEmail({
      // Sin cuenta se comprueba igual, con un correo imposible, para no responder distinto
      body: { email: correo ?? "sin-cuenta@example.invalid", password: contrasena },
      headers: solicitud.headers,
      asResponse: true,
    });
  }
  const cookies = obtenerCookiesDeSesion(await conDuracionMinima(comprobarContrasena()));
  return cookies ? { cookies } : { error: "Los datos no coinciden. Revisalos o entrá con un enlace al correo." };
}

export async function cerrarSesion(solicitud: Request) {
  const { headers } = await auth.api.signOut({ headers: solicitud.headers, returnHeaders: true });
  return extraerCookies(headers);
}

function obtenerCookiesDeSesion(respuesta: Response) {
  if (respuesta.status >= 500) throw new Error("Better Auth no pudo comprobar el acceso");
  return respuesta.ok ? extraerCookies(respuesta.headers) : null;
}

/** Copia solo las cookies: el resto de la respuesta de Better Auth incluye el token de sesión. */
function extraerCookies(origen: Headers) {
  const cookies = new Headers();
  for (const cookie of origen.getSetCookie()) cookies.append("Set-Cookie", cookie);
  return cookies;
}

/** Sirve para mostrar u ocultar opciones, no para dar permisos: no comprueba que la sesión sea válida. */
export function pareceTenerSesion(solicitud: Request) {
  return getSessionCookie(solicitud, { cookiePrefix: PREFIJO_DE_COOKIES }) !== null;
}

/** Exige una sesión válida, aunque falte completar los datos. */
export async function exigirSesion(solicitud: Request) {
  const sesion = await auth.api.getSession({ headers: solicitud.headers });
  if (!sesion) throw redirect(`/entrar?volverA=${obtenerPaginaActual(solicitud)}`);

  const { id, name, email, apellidos, username, telefono, condicionesAceptadasEn } = sesion.user;
  return {
    id: Number(id),
    nombre: name,
    apellidos: apellidos ?? "",
    username: username ?? "",
    correo: email,
    telefono: telefono ?? "",
    datosCompletos: Boolean(condicionesAceptadasEn),
  };
}

/** Exige una sesión con los datos completos. Lo usa toda página privada. */
export async function exigirUsuario(solicitud: Request) {
  const usuario = await exigirSesion(solicitud);
  if (!usuario.datosCompletos) throw redirect(`/completar-datos?volverA=${obtenerPaginaActual(solicitud)}`);
  return usuario;
}

function obtenerPaginaActual(solicitud: Request) {
  const { pathname, search } = new URL(solicitud.url);
  return encodeURIComponent(pathname + search);
}

export async function completarDatos(
  solicitud: Request,
  usuarioId: number,
  datosRecibidos: DatosDeRegistro,
  aceptaCondiciones: boolean,
) {
  const { datos, error } = validarDatosDeRegistro(datosRecibidos);
  if (!datos) return { error };
  if (!aceptaCondiciones) {
    return { error: "Para continuar, aceptá los términos y la política de privacidad." };
  }
  // Sin límite se podrían probar códigos de invitación y nombres de usuario hasta acertar
  if (await superaLimite(solicitud, env.LIMITE_ENTRADAS_POR_CUENTA, `registro:${usuarioId}`)) {
    return { error: ERROR_DE_INTENTOS };
  }
  return conDuracionMinima(registrar(usuarioId, datos));
}

async function registrar(
  usuarioId: number,
  { contrasena, codigoDeInvitacion, ...datos }: DatosDeRegistro,
): Promise<{ error?: string }> {
  const invitadoPor = codigoDeInvitacion
    ? await repositorio.buscarUsuarioPorCodigoDeInvitacion(codigoDeInvitacion)
    : null;
  if (invitadoPor === undefined) return { error: ERROR_DE_INVITACION };

  const hashDeContrasena = await (await auth.$context).password.hash(contrasena);
  const registro = { ...datos, invitadoPor, codigoInvitacion: generarCodigoDeInvitacion() };
  const restriccion = await repositorio.guardarRegistro(usuarioId, registro, hashDeContrasena);

  switch (restriccion) {
    case null:
    case "credenciales_proveedor_cuenta_en_proveedor_key": // El formulario se envió dos veces a la vez
      return {};
    case "usuarios_username_key":
      return { error: "Ese nombre de usuario ya está ocupado. Probá con otro." };
    case "usuarios_limite_de_invitaciones":
      return { error: ERROR_DE_INVITACION };
    case "usuarios_codigo_invitacion_key":
      return { error: "No pudimos guardar tus datos. Probá de nuevo." };
    default:
      throw new Error(`El registro incumple la restricción ${restriccion}`);
  }
}

function generarCodigoDeInvitacion() {
  const [numeroAlAzar] = crypto.getRandomValues(new Uint32Array(1));
  return String(numeroAlAzar % 1_000_000).padStart(6, "0");
}

export async function editarDatos(usuarioId: number, datosRecibidos: DatosDeContacto) {
  const { datos, error } = validarDatosDeContacto(datosRecibidos);
  if (!datos) return { error };
  await repositorio.guardarDatosDeContacto(usuarioId, datos);
  return {};
}
