import { and, count, eq, gt, isNull, lt, sql } from "drizzle-orm";
import { baseDeDatos } from "~/backend/db/conexion";
import { accesos, recuperacionesDeContrasena, registrosPendientes, usuarios } from "~/backend/db/esquema";
import type { DatosPersonales, NombreCompleto } from "./cuentas.validacion";

const USOS_POR_CODIGO_DE_INVITACION = 2;

/** Datos de alguien que se registró y todavía no confirma su correo. */
export type RegistroPendiente = typeof registrosPendientes.$inferSelect;

export async function guardarNombreCompleto(
  usuarioId: number,
  { nombre, apellidos }: NombreCompleto,
) {
  await baseDeDatos
    .update(usuarios)
    .set({ name: nombre, apellidos })
    .where(eq(usuarios.id, usuarioId));
}

/** Se ejecuta al guardar otro enlace, para no conservar datos de quien nunca usó el suyo. */
function borrarEnlacesVencidos() {
  const ahora = new Date();
  return [
    baseDeDatos.delete(registrosPendientes).where(lt(registrosPendientes.venceEn, ahora)),
    baseDeDatos.delete(recuperacionesDeContrasena).where(lt(recuperacionesDeContrasena.venceEn, ahora)),
  ] as const;
}

export async function guardarRegistroPendiente(registro: RegistroPendiente) {
  await baseDeDatos.batch([
    ...borrarEnlacesVencidos(),
    baseDeDatos.insert(registrosPendientes).values(registro),
  ]);
}

export async function buscarRegistroPendiente(hashDelEnlace: string) {
  const [registro] = await baseDeDatos
    .select()
    .from(registrosPendientes)
    .where(and(eq(registrosPendientes.hashDelEnlace, hashDelEnlace), gt(registrosPendientes.venceEn, new Date())));
  return registro;
}

export async function guardarRecuperacionDeContrasena(hashDelEnlace: string, usuarioId: number, venceEn: Date) {
  await baseDeDatos.batch([
    ...borrarEnlacesVencidos(),
    baseDeDatos.insert(recuperacionesDeContrasena).values({ hashDelEnlace, usuarioId, venceEn }),
  ]);
}

/** Devuelve a quién pertenece un enlace vigente, con los datos que su contraseña nueva no debería repetir. */
export async function buscarUsuarioPorRecuperacion(hashDelEnlace: string) {
  const [usuario] = await baseDeDatos
    .select({
      id: usuarios.id,
      correo: usuarios.email,
      nombre: usuarios.name,
      apellidos: usuarios.apellidos,
      username: usuarios.username,
    })
    .from(recuperacionesDeContrasena)
    .innerJoin(usuarios, eq(usuarios.id, recuperacionesDeContrasena.usuarioId))
    .where(
      and(
        eq(recuperacionesDeContrasena.hashDelEnlace, hashDelEnlace),
        eq(usuarios.activo, true),
        gt(recuperacionesDeContrasena.venceEn, new Date()),
      ),
    );
  return usuario;
}

/** Consulta que crea o reemplaza la contraseña. Better Auth la busca con estos valores de proveedor y cuenta. */
function guardarContrasena(correo: string, hashDeContrasena: string) {
  return baseDeDatos.execute(sql`
    insert into credenciales (usuario_id, proveedor, cuenta_en_proveedor, hash_contrasena)
    select id, 'credential', id::text, ${hashDeContrasena} from usuarios where correo = ${correo}
    on conflict (proveedor, cuenta_en_proveedor)
      do update set hash_contrasena = excluded.hash_contrasena
  `);
}

/** Cierra además todas las sesiones y anula los otros enlaces pedidos, por si alguien más tenía acceso. */
export async function cambiarContrasena(usuarioId: number, correo: string, hashDeContrasena: string) {
  await baseDeDatos.batch([
    guardarContrasena(correo, hashDeContrasena),
    baseDeDatos.delete(accesos).where(eq(accesos.userId, usuarioId)),
    baseDeDatos.delete(recuperacionesDeContrasena).where(eq(recuperacionesDeContrasena.usuarioId, usuarioId)),
  ]);
}

/**
 * Crea la cuenta con su contraseña y gasta el enlace: se guarda todo o nada.
 * Si la base lo rechaza, devuelve el nombre de la restricción incumplida.
 */
export function crearCuenta(registro: RegistroPendiente, codigoInvitacion: string) {
  return obtenerRestriccionIncumplida(
    baseDeDatos.batch([
      baseDeDatos.insert(usuarios).values({
        name: registro.nombre,
        apellidos: registro.apellidos,
        username: registro.username,
        email: registro.correo,
        fechaNacimiento: registro.fechaNacimiento,
        condicionesAceptadasEn: registro.condicionesAceptadasEn,
        invitadoPor: registro.invitadoPor,
        codigoInvitacion,
      }),
      guardarContrasena(registro.correo, registro.hashDeContrasena),
      baseDeDatos.delete(registrosPendientes).where(eq(registrosPendientes.hashDelEnlace, registro.hashDelEnlace)),
    ]),
  );
}

/**
 * Agrega los datos que faltan en una cuenta creada con Google. No cambia una que ya los tenga.
 * Si la base lo rechaza, devuelve el nombre de la restricción incumplida.
 */
export function completarCuenta(
  usuarioId: number,
  { nombre, apellidos, username, fechaNacimiento }: DatosPersonales,
  invitadoPor: number | null,
  codigoInvitacion: string,
) {
  return obtenerRestriccionIncumplida(
    baseDeDatos
      .update(usuarios)
      .set({
        name: nombre,
        apellidos,
        username,
        fechaNacimiento,
        invitadoPor,
        codigoInvitacion,
        condicionesAceptadasEn: new Date(),
      })
      .where(and(eq(usuarios.id, usuarioId), isNull(usuarios.condicionesAceptadasEn))),
  );
}

/** Espera la escritura. Devuelve null si se guardó, o el nombre de la restricción que lo impidió. */
async function obtenerRestriccionIncumplida(escritura: PromiseLike<unknown>) {
  try {
    await escritura;
    return null;
  } catch (error) {
    const { cause, constraint } = error as { cause?: { constraint?: string }; constraint?: string };
    const restriccion = constraint ?? cause?.constraint;
    if (restriccion) return restriccion;
    throw error;
  }
}

export async function tieneCuentaActiva(usuarioId: number) {
  return (await baseDeDatos.$count(usuarios, and(eq(usuarios.id, usuarioId), eq(usuarios.activo, true)))) > 0;
}

export async function buscarIdPorCorreo(correo: string) {
  const [usuario] = await baseDeDatos.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.email, correo));
  return usuario?.id;
}

export async function buscarCorreoPorUsername(username: string) {
  const [usuario] = await baseDeDatos
    .select({ correo: usuarios.email })
    .from(usuarios)
    .where(eq(usuarios.username, username));
  return usuario?.correo;
}

/** Devuelve el id de quien invita, o undefined si el código no existe o ya se agotó. */
export async function buscarInvitadorDisponible(codigoInvitacion: string) {
  const [invitador] = await baseDeDatos
    .select({ id: usuarios.id })
    .from(usuarios)
    .where(and(eq(usuarios.codigoInvitacion, codigoInvitacion), eq(usuarios.activo, true)));
  if (!invitador) return undefined;

  const [invitados] = await baseDeDatos
    .select({ cantidad: count() })
    .from(usuarios)
    .where(eq(usuarios.invitadoPor, invitador.id));
  return invitados.cantidad < USOS_POR_CODIGO_DE_INVITACION ? invitador.id : undefined;
}
