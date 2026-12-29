import { and, count, eq, gt, inArray, like, lt, sql } from "drizzle-orm";
import { baseDeDatos } from "~/backend/db/conexion";
import { accesos, usuarios, verificaciones } from "~/backend/db/esquema";
import type { DatosDeContacto } from "./cuentas.validacion";

const USOS_POR_CODIGO_DE_INVITACION = 2;

/** Datos de alguien que se registró y todavía no confirma su correo. */
export type RegistroPendiente = DatosDeContacto & {
  correo: string;
  username: string;
  fechaNacimiento: string;
  invitadoPor: number | null;
  hashDeContrasena: string;
};

export async function guardarDatosDeContacto(
  usuarioId: number,
  { nombre, apellidos, telefono }: DatosDeContacto,
) {
  await baseDeDatos
    .update(usuarios)
    .set({ name: nombre, apellidos, telefono, updatedAt: new Date() })
    .where(eq(usuarios.id, usuarioId));
}

/** Aprovecha para borrar lo vencido, y así no conservar datos de quien nunca usó su enlace. */
export async function guardarEnlace(hashDelEnlace: string, contenido: string, venceEn: Date) {
  await baseDeDatos.batch([
    baseDeDatos.delete(verificaciones).where(lt(verificaciones.expiresAt, new Date())),
    baseDeDatos
      .insert(verificaciones)
      .values({ identifier: hashDelEnlace, value: contenido, expiresAt: venceEn }),
  ]);
}

export async function buscarEnlaceVigente(hashDelEnlace: string) {
  const [enlace] = await baseDeDatos
    .select({ contenido: verificaciones.value, creadoEn: verificaciones.createdAt })
    .from(verificaciones)
    .where(and(eq(verificaciones.identifier, hashDelEnlace), gt(verificaciones.expiresAt, new Date())));
  return enlace;
}

/** Consulta que crea o reemplaza la contraseña. Better Auth la busca con estos valores de proveedor y cuenta. */
function guardarContrasena(correo: string, hashDeContrasena: string) {
  return baseDeDatos.execute(sql`
    insert into credenciales (usuario_id, proveedor, cuenta_en_proveedor, hash_contrasena)
    select id, 'credential', id::text, ${hashDeContrasena} from usuarios where correo = ${correo}
    on conflict (proveedor, cuenta_en_proveedor)
      do update set hash_contrasena = excluded.hash_contrasena, actualizado_en = now()
  `);
}

/** Cierra además todas las sesiones y anula los otros enlaces pedidos, por si alguien más tenía acceso. */
export async function cambiarContrasena(correo: string, hashDeContrasena: string) {
  await baseDeDatos.batch([
    guardarContrasena(correo, hashDeContrasena),
    baseDeDatos
      .delete(accesos)
      .where(
        inArray(
          accesos.userId,
          baseDeDatos.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.email, correo)),
        ),
      ),
    baseDeDatos
      .delete(verificaciones)
      .where(and(like(verificaciones.identifier, "contrasena:%"), eq(verificaciones.value, correo))),
  ]);
}

/**
 * Crea la cuenta con su contraseña y gasta el enlace: se guarda todo o nada.
 * Si la base lo rechaza, devuelve el nombre de la restricción incumplida.
 */
export async function crearCuenta(
  hashDelEnlace: string,
  { correo, nombre, hashDeContrasena, ...datos }: RegistroPendiente,
  codigoInvitacion: string,
  condicionesAceptadasEn: Date,
) {
  try {
    await baseDeDatos.batch([
      baseDeDatos.insert(usuarios).values({
        ...datos,
        name: nombre,
        email: correo,
        emailVerified: true,
        codigoInvitacion,
        condicionesAceptadasEn,
      }),
      guardarContrasena(correo, hashDeContrasena),
      baseDeDatos.delete(verificaciones).where(eq(verificaciones.identifier, hashDelEnlace)),
    ]);
    return null;
  } catch (error) {
    const restriccion = obtenerRestriccionIncumplida(error);
    if (restriccion) return restriccion;
    throw error;
  }
}

function obtenerRestriccionIncumplida(error: unknown) {
  const { cause, constraint } = error as { cause?: { constraint?: string }; constraint?: string };
  return constraint ?? cause?.constraint;
}

export async function existeCuentaConCorreo(correo: string) {
  return (await baseDeDatos.$count(usuarios, eq(usuarios.email, correo))) > 0;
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
    .where(eq(usuarios.codigoInvitacion, codigoInvitacion));
  if (!invitador) return undefined;

  const [invitados] = await baseDeDatos
    .select({ cantidad: count() })
    .from(usuarios)
    .where(eq(usuarios.invitadoPor, invitador.id));
  return invitados.cantidad < USOS_POR_CODIGO_DE_INVITACION ? invitador.id : undefined;
}
