import { createHash, randomBytes } from "node:crypto";
import { env, waitUntil } from "cloudflare:workers";
import { getSessionCookie } from "better-auth/cookies";
import { redirect } from "react-router";
import { enviarCorreo } from "~/backend/integrations/correo";
import { auth, PREFIJO_DE_COOKIES } from "./cuentas.auth";
import * as repositorio from "./cuentas.repository";
import { revisarContrasena } from "./cuentas.contrasena";
import {
  ERROR_DE_CORREO,
  normalizarCorreo,
  obtenerDestinoSeguro,
  validarNombreCompleto,
  validarDatosDeRegistro,
  validarDatosPersonales,
  type NombreCompleto,
  type DatosDeRegistro,
  type DatosPersonales,
} from "./cuentas.validacion";

export { obtenerDestinoSeguro };

const DURACION_MINIMA_EN_MS = 1000;
const HORAS_PARA_CONFIRMAR_REGISTRO = 24;
const MINUTOS_PARA_CAMBIAR_CONTRASENA = 15;
const ERROR_DE_ENTRADA =
  "Los datos no coinciden. Si acabás de registrarte, primero confirmá tu correo con el enlace que te enviamos.";
const ERROR_DE_INTENTOS = "Hiciste muchos intentos seguidos. Esperá un minuto y probá de nuevo.";
const ERROR_DE_ENLACE = "Este enlace no es válido, venció o ya se usó.";
const ERROR_DE_USERNAME = "Ese nombre de usuario ya está ocupado. Probá con otro.";
const ERROR_DE_CONDICIONES = "Para continuar, aceptá los términos y la política de privacidad.";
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
export async function pedirCambioDeContrasena(solicitud: Request, correo: string, volverA: string | null) {
  const correoNormalizado = normalizarCorreo(correo);
  if (!correoNormalizado) return { error: ERROR_DE_CORREO };

  async function enviarEnlaceSiCorresponde(destinatario: string) {
    if (await superaLimite(solicitud, env.LIMITE_ENLACES_POR_CORREO, destinatario)) return;
    const usuarioId = await repositorio.buscarIdPorCorreo(destinatario);
    if (!usuarioId) return;

    const token = generarToken();
    await repositorio.guardarRecuperacionDeContrasena(
      calcularHashDelEnlace(token),
      usuarioId,
      new Date(Date.now() + MINUTOS_PARA_CAMBIAR_CONTRASENA * 60 * 1000),
    );
    const enlace = construirEnlace("/recuperar-contrasena/nueva", token, obtenerDestinoSeguro(volverA));
    waitUntil(
      enviarCorreo({
        destinatario,
        asunto: "Creá una contraseña nueva en Tutorías",
        texto: `Abrí este enlace para crear una contraseña nueva:\n${enlace}\n\nSirve una sola vez y vence en ${MINUTOS_PARA_CAMBIAR_CONTRASENA} minutos.\nSi no lo pediste, ignorá este correo: tu contraseña no cambió.`,
      }),
    );
  }
  await conDuracionMinima(enviarEnlaceSiCorresponde(correoNormalizado));
  return {};
}

/** Cambia la contraseña y devuelve la cookie de una sesión nueva. Las demás sesiones se cierran. */
export async function cambiarContrasena(
  solicitud: Request,
  token: string,
  contrasenaNueva: string,
): Promise<{ cookies?: Headers; error?: string }> {
  const hashDelEnlace = calcularHashDelEnlace(token);
  if (await superaLimite(solicitud, env.LIMITE_ENTRADAS_POR_CUENTA, hashDelEnlace)) {
    return { error: ERROR_DE_INTENTOS };
  }

  async function cambiarSiElEnlaceSirve() {
    const usuario = await repositorio.buscarUsuarioPorRecuperacion(hashDelEnlace);
    if (!usuario?.correo) return { error: ERROR_DE_ENLACE };
    const error = revisarContrasena(contrasenaNueva, usuario);
    if (error) return { error };

    const { id, correo } = usuario;
    await repositorio.cambiarContrasena(id, correo, await (await auth.$context).password.hash(contrasenaNueva));
    const cookies = await iniciarSesion(solicitud, correo, contrasenaNueva);
    return cookies ? { cookies } : { error: ERROR_DE_ENLACE };
  }
  return conDuracionMinima(cambiarSiElEnlaceSirve());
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
    // Sin cuenta se comprueba igual, con un correo imposible, para no responder distinto
    return iniciarSesion(solicitud, correo ?? "sin-cuenta@example.invalid", contrasena);
  }
  const cookies = await conDuracionMinima(comprobarContrasena());
  return cookies ? { cookies } : { error: ERROR_DE_ENTRADA };
}

/** Devuelve la dirección de Google a la que hay que ir y la cookie que comprueba el regreso. */
export async function iniciarIngresoConGoogle(solicitud: Request, volverA: string | null) {
  const { headers, response } = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: construirDireccion("/completar-datos", volverA).href,
      errorCallbackURL: construirDireccion("/entrar", volverA).href,
    },
    headers: solicitud.headers,
    returnHeaders: true,
  });
  if (!response.url) throw new Error("Better Auth no devolvió la dirección de Google");
  return { direccionDeGoogle: response.url, cookies: extraerCookies(headers) };
}

/** Crea la cuenta o entra a la existente. Si algo falla, la respuesta vuelve a Entrar con `error` en la dirección. */
export function terminarIngresoConGoogle(solicitud: Request) {
  return auth.handler(solicitud);
}

export async function cerrarSesion(solicitud: Request) {
  const { headers } = await auth.api.signOut({ headers: solicitud.headers, returnHeaders: true });
  return extraerCookies(headers);
}

/** Devuelve la cookie de la sesión nueva, o null si los datos no coinciden. */
async function iniciarSesion(solicitud: Request, correo: string, contrasena: string) {
  const respuesta = await auth.api.signInEmail({
    body: { email: correo, password: contrasena },
    headers: solicitud.headers,
    asResponse: true,
  });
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

/** Exige una sesión válida y los datos completos. Lo usa toda página privada. */
export async function exigirUsuario(solicitud: Request) {
  const { datosCompletos, ...usuario } = await exigirSesion(solicitud);
  if (!datosCompletos) throw redirect(`/completar-datos?volverA=${obtenerPaginaActual(solicitud)}`);
  return usuario;
}

/** Exige una sesión válida de una cuenta que no se haya eliminado, aunque le falten datos. */
async function exigirSesion(solicitud: Request) {
  const sesion = await auth.api.getSession({ headers: solicitud.headers });
  if (!sesion?.user.activo) throw redirect(`/entrar?volverA=${obtenerPaginaActual(solicitud)}`);

  const { id, name, email, apellidos, username, condicionesAceptadasEn } = sesion.user;
  return {
    id: Number(id),
    nombre: name,
    apellidos: apellidos ?? "",
    username: username ?? "",
    correo: email,
    datosCompletos: Boolean(condicionesAceptadasEn),
  };
}

/** Datos de quien entró con Google y no terminó su registro. A los demás los lleva a su destino. */
export async function exigirUsuarioPorCompletar(solicitud: Request) {
  const { datosCompletos, id, nombre, apellidos, correo } = await exigirSesion(solicitud);
  if (datosCompletos) {
    throw redirect(obtenerDestinoSeguro(new URL(solicitud.url).searchParams.get("volverA")));
  }
  return { id, nombre, apellidos, correo };
}

/** Termina el registro de quien entró con Google. */
export async function completarDatos(
  solicitud: Request,
  usuarioId: number,
  datosRecibidos: DatosPersonales,
  aceptaCondiciones: boolean,
): Promise<{ error?: string }> {
  const { datos, error } = validarDatosPersonales(datosRecibidos);
  if (!datos) return { error };
  if (!aceptaCondiciones) return { error: ERROR_DE_CONDICIONES };
  // Frena a quien prueba nombres de usuario o códigos de invitación
  if (await superaLimite(solicitud, env.LIMITE_ENTRADAS_POR_CUENTA, `completar:${usuarioId}`)) {
    return { error: ERROR_DE_INTENTOS };
  }

  const invitadoPor = await buscarInvitador(datos.codigoDeInvitacion);
  if (invitadoPor === undefined) return { error: ERROR_DE_INVITACION };

  const restriccion = await repositorio.completarCuenta(usuarioId, datos, invitadoPor, generarCodigoDeInvitacion());
  switch (restriccion) {
    case null:
      return {};
    case "usuarios_username_key":
      return { error: ERROR_DE_USERNAME };
    case "usuarios_limite_de_invitaciones":
      return { error: ERROR_DE_INVITACION };
    case "usuarios_codigo_invitacion_key":
      return { error: "No pudimos guardar tus datos. Probá de nuevo." };
    default:
      throw new Error(`Los datos incumplen la restricción ${restriccion}`);
  }
}

function obtenerPaginaActual(solicitud: Request) {
  const { pathname, search } = new URL(solicitud.url);
  return encodeURIComponent(pathname + search);
}

/**
 * Guarda el registro y envía un enlace para confirmar el correo. La cuenta se crea al confirmarlo.
 * Responde igual si el correo ya tiene cuenta: solo se entera su dueño, por correo.
 */
export async function registrarse(
  solicitud: Request,
  datosRecibidos: DatosDeRegistro,
  aceptaCondiciones: boolean,
  volverA: string | null,
): Promise<{ error?: string }> {
  const { datos, error } = validarDatosDeRegistro(datosRecibidos);
  if (!datos) return { error };
  if (!aceptaCondiciones) return { error: ERROR_DE_CONDICIONES };
  // Frena a quien prueba nombres de usuario o códigos de invitación, o llena de correos a otra persona
  if (await superaLimite(solicitud, env.LIMITE_ENLACES_POR_CORREO, `registro:${datos.correo}`)) {
    return { error: ERROR_DE_INTENTOS };
  }
  return conDuracionMinima(iniciarRegistro(datos, obtenerDestinoSeguro(volverA)));
}

async function iniciarRegistro(
  { contrasena, codigoDeInvitacion, ...datos }: DatosDeRegistro,
  volverA: string,
): Promise<{ error?: string }> {
  if (await repositorio.buscarCorreoPorUsername(datos.username)) return { error: ERROR_DE_USERNAME };
  const invitadoPor = await buscarInvitador(codigoDeInvitacion);
  if (invitadoPor === undefined) return { error: ERROR_DE_INVITACION };

  if (await repositorio.buscarIdPorCorreo(datos.correo)) {
    waitUntil(enviarAvisoDeCuentaExistente(datos.correo));
    return {};
  }

  const token = generarToken();
  await repositorio.guardarRegistroPendiente({
    ...datos,
    hashDelEnlace: calcularHashDelEnlace(token),
    hashDeContrasena: await (await auth.$context).password.hash(contrasena),
    invitadoPor,
    condicionesAceptadasEn: new Date(),
    venceEn: new Date(Date.now() + HORAS_PARA_CONFIRMAR_REGISTRO * 60 * 60 * 1000),
  });
  waitUntil(enviarEnlaceDeConfirmacion(datos.correo, token, volverA));
  return {};
}

/** Devuelve null si no se escribió un código, o undefined si el escrito no sirve. */
async function buscarInvitador(codigoDeInvitacion: string) {
  return codigoDeInvitacion ? repositorio.buscarInvitadorDisponible(codigoDeInvitacion) : null;
}

// Los correos no incluyen el nombre escrito: cualquiera podría usarlo para enviar mensajes a otra persona
function enviarEnlaceDeConfirmacion(destinatario: string, token: string, volverA: string) {
  const enlace = construirEnlace("/registro/confirmar", token, volverA);
  return enviarCorreo({
    destinatario,
    asunto: "Confirmá tu correo en Tutorías",
    texto: `Para terminar tu registro, abrí este enlace y escribí la contraseña que elegiste:\n${enlace}\n\nSirve una sola vez y vence en ${HORAS_PARA_CONFIRMAR_REGISTRO} horas.\nSi no te registraste, ignorá este correo.`,
  });
}

function enviarAvisoDeCuentaExistente(destinatario: string) {
  return enviarCorreo({
    destinatario,
    asunto: "Ya tenés una cuenta en Tutorías",
    texto: `Alguien intentó registrarse con este correo, que ya tiene una cuenta.\n\nSi fuiste vos, entrá en ${new URL("/entrar", env.BETTER_AUTH_URL)}\nSi olvidaste tu contraseña, creá otra en ${new URL("/recuperar-contrasena", env.BETTER_AUTH_URL)}\n\nSi no fuiste vos, ignorá este correo: tu cuenta no cambió.`,
  });
}

/**
 * Crea la cuenta y devuelve la cookie de su sesión.
 * Pide la contraseña del registro porque alguien pudo registrarse con un correo ajeno: si bastara el enlace,
 * su dueño activaría una cuenta cuya contraseña conoce otra persona.
 */
export async function confirmarRegistro(solicitud: Request, token: string, contrasena: string) {
  const hashDelEnlace = calcularHashDelEnlace(token);
  if (await superaLimite(solicitud, env.LIMITE_ENTRADAS_POR_CUENTA, hashDelEnlace)) {
    return { error: ERROR_DE_INTENTOS };
  }
  return conDuracionMinima(crearCuentaConfirmada(solicitud, hashDelEnlace, contrasena));
}

async function crearCuentaConfirmada(
  solicitud: Request,
  hashDelEnlace: string,
  contrasena: string,
): Promise<{ cookies?: Headers; error?: string }> {
  const registro = await repositorio.buscarRegistroPendiente(hashDelEnlace);
  if (!registro) return { error: ERROR_DE_ENLACE };

  const { password } = await auth.$context;
  if (!(await password.verify({ hash: registro.hashDeContrasena, password: contrasena }))) {
    return { error: "Esa no es la contraseña que elegiste al registrarte." };
  }

  let restriccion = await repositorio.crearCuenta(registro, generarCodigoDeInvitacion());
  // El código de invitación se agotó mientras confirmaba: se crea la cuenta sin él
  if (restriccion === "usuarios_limite_de_invitaciones") {
    restriccion = await repositorio.crearCuenta({ ...registro, invitadoPor: null }, generarCodigoDeInvitacion());
  }

  switch (restriccion) {
    case null:
    case "usuarios_correo_key": // Ya confirmó con otro enlace: entra si la contraseña es la de su cuenta
      break;
    case "usuarios_username_key":
      return { error: "Alguien ocupó ese nombre de usuario antes de que confirmaras. Registrate de nuevo con otro." };
    case "usuarios_codigo_invitacion_key":
    case "usuarios_pkey":
      return { error: "No pudimos crear tu cuenta. Probá de nuevo." };
    default:
      throw new Error(`El registro incumple la restricción ${restriccion}`);
  }

  const cookies = await iniciarSesion(solicitud, registro.correo, contrasena);
  return cookies ? { cookies } : { error: ERROR_DE_ENLACE };
}

function generarToken() {
  return randomBytes(32).toString("base64url");
}

function construirEnlace(pagina: string, token: string, volverA: string) {
  const enlace = construirDireccion(pagina, volverA);
  enlace.searchParams.set("token", token);
  return enlace;
}

function construirDireccion(pagina: string, volverA: string | null) {
  const direccion = new URL(pagina, env.BETTER_AUTH_URL);
  direccion.searchParams.set("volverA", obtenerDestinoSeguro(volverA));
  return direccion;
}

/** Se guarda solo el hash: quien lea la base de datos no puede usar los enlaces. */
function calcularHashDelEnlace(token: string) {
  return createHash("sha256").update(token).digest("base64url");
}

function generarCodigoDeInvitacion() {
  const [numeroAlAzar] = crypto.getRandomValues(new Uint32Array(1));
  return String(numeroAlAzar % 1_000_000).padStart(6, "0");
}

export async function editarDatos(usuarioId: number, datosRecibidos: NombreCompleto) {
  const { datos, error } = validarNombreCompleto(datosRecibidos);
  if (!datos) return { error };
  await repositorio.guardarNombreCompleto(usuarioId, datos);
  return {};
}
