import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { baseDeDatos } from "~/backend/db/conexion";
import { accesos, credenciales, usuarios } from "~/backend/db/esquema";
import { tieneCuentaActiva } from "./cuentas.repository";

export const PREFIJO_DE_COOKIES = "tutorias";

// Se usa solo desde el servidor. No publicar `auth.handler`: sus rutas devuelven el token de sesión.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(baseDeDatos, {
    provider: "pg",
    schema: { user: usuarios, session: accesos, account: credenciales },
  }),
  // Las cuentas solo las crea confirmarRegistro, en cuentas.service.ts
  emailAndPassword: { enabled: true, disableSignUp: true },
  user: {
    additionalFields: {
      apellidos: { type: "string", required: false, input: false },
      username: { type: "string", required: false, input: false },
      activo: { type: "boolean", required: false, input: false },
    },
  },
  // La sesión dura 7 días desde que se entra, sin renovarse
  session: { disableSessionRefresh: true },
  // Nadie entra a una cuenta eliminada, sin importar cómo lo intente. De quien entra no se guarda
  // desde qué dirección ni con qué navegador, ni cuándo cambió su acceso
  databaseHooks: {
    session: {
      create: {
        before: async ({ userId }) =>
          (await tieneCuentaActiva(Number(userId))) && {
            data: { ipAddress: undefined, userAgent: undefined, updatedAt: undefined },
          },
      },
    },
  },
  advanced: {
    cookiePrefix: PREFIJO_DE_COOKIES,
    database: {
      generateId: "serial", // Los id los asigna la base de datos
      validateSchema: false, // Faltan a propósito columnas que no usamos: IP, navegador, fechas, tokens de Google y si el correo está confirmado, que siempre lo está
    },
  },
  // Solo el mensaje: los demás argumentos pueden traer datos personales
  logger: { log: (nivel, mensaje) => console.log(`[acceso] ${nivel}: ${mensaje}`) },
});
