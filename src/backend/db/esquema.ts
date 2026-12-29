import { bigint, boolean, date, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// Tablas de schema.sql que ya usa el código. Las reglas y restricciones viven solo en ese archivo.
// Better Auth exige las propiedades en inglés; las columnas y los campos propios van en español.

const fecha = (nombreColumna: string) => timestamp(nombreColumna, { withTimezone: true });

const idConsecutivo = () => bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity();

export const usuarios = pgTable("usuarios", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(), // 9 dígitos al azar, según schema.sql
  email: text("correo").notNull(),
  emailVerified: boolean("correo_confirmado").notNull(),
  name: text("nombre").notNull(),
  apellidos: text("apellidos"),
  username: text("username"),
  fechaNacimiento: date("fecha_nacimiento"),
  condicionesAceptadasEn: fecha("condiciones_aceptadas_en"),
  codigoInvitacion: text("codigo_invitacion"),
  invitadoPor: integer("invitado_por"),
});

export const credenciales = pgTable("credenciales", {
  id: idConsecutivo(),
  userId: integer("usuario_id").notNull(),
  providerId: text("proveedor").notNull(),
  accountId: text("cuenta_en_proveedor").notNull(),
  password: text("hash_contrasena"),
});

export const accesos = pgTable("accesos", {
  id: idConsecutivo(),
  userId: integer("usuario_id").notNull(),
  token: text("token").notNull(),
  expiresAt: fecha("vence_en").notNull(),
  createdAt: fecha("creado_en").notNull().defaultNow(),
});

export const registrosPendientes = pgTable("registros_pendientes", {
  hashDelEnlace: text("hash_enlace").primaryKey(),
  correo: text("correo").notNull(),
  nombre: text("nombre").notNull(),
  apellidos: text("apellidos").notNull(),
  username: text("username").notNull(),
  fechaNacimiento: date("fecha_nacimiento").notNull(),
  hashDeContrasena: text("hash_contrasena").notNull(),
  invitadoPor: integer("invitado_por"),
  condicionesAceptadasEn: fecha("condiciones_aceptadas_en").notNull(),
  venceEn: fecha("vence_en").notNull(),
});

export const recuperacionesDeContrasena = pgTable("recuperaciones_contrasena", {
  hashDelEnlace: text("hash_enlace").primaryKey(),
  usuarioId: integer("usuario_id").notNull(),
  venceEn: fecha("vence_en").notNull(),
});
