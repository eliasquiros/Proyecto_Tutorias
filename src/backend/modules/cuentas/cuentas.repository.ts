import { eq } from "drizzle-orm";
import { baseDeDatos } from "~/backend/db/conexion";
import { credenciales, usuarios } from "~/backend/db/esquema";
import type { DatosDeContacto } from "./cuentas.validacion";

type Registro = DatosDeContacto & {
  username: string;
  fechaNacimiento: string;
  codigoInvitacion: string;
  invitadoPor: number | null;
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

/**
 * Guarda juntos los datos y la contraseña: se guarda todo o nada.
 * Si la base lo rechaza, devuelve el nombre de la restricción incumplida.
 */
export async function guardarRegistro(
  usuarioId: number,
  { nombre, ...datos }: Registro,
  hashDeContrasena: string,
) {
  const ahora = new Date();
  try {
    await baseDeDatos.batch([
      baseDeDatos
        .update(usuarios)
        .set({ ...datos, name: nombre, condicionesAceptadasEn: ahora, updatedAt: ahora })
        .where(eq(usuarios.id, usuarioId)),
      // Better Auth busca la contraseña con estos valores de proveedor y cuenta
      baseDeDatos.insert(credenciales).values({
        userId: usuarioId,
        accountId: String(usuarioId),
        providerId: "credential",
        password: hashDeContrasena,
      }),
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

export async function buscarCorreoPorUsername(username: string) {
  const [usuario] = await baseDeDatos
    .select({ correo: usuarios.email })
    .from(usuarios)
    .where(eq(usuarios.username, username));
  return usuario?.correo;
}

export async function buscarUsuarioPorCodigoDeInvitacion(codigoInvitacion: string) {
  const [usuario] = await baseDeDatos
    .select({ id: usuarios.id })
    .from(usuarios)
    .where(eq(usuarios.codigoInvitacion, codigoInvitacion));
  return usuario?.id;
}
