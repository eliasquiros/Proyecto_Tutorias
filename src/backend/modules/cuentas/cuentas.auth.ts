import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { baseDeDatos } from "~/backend/db/conexion";
import { accesos, credenciales, usuarios, verificaciones } from "~/backend/db/esquema";

export const PREFIJO_DE_COOKIES = "tutorias";

// Se usa solo desde el servidor. No publicar `auth.handler`: sus rutas devuelven el token de sesión.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(baseDeDatos, {
    provider: "pg",
    schema: { user: usuarios, session: accesos, account: credenciales, verification: verificaciones },
  }),
  // Las cuentas solo las crea confirmarRegistro, en cuentas.service.ts
  emailAndPassword: { enabled: true, disableSignUp: true },
  user: {
    additionalFields: {
      apellidos: { type: "string", required: false, input: false },
      username: { type: "string", required: false, input: false },
      telefono: { type: "string", required: false, input: false },
    },
  },
  // La sesión dura 7 días desde que se entra, sin renovarse
  session: { disableSessionRefresh: true },
  // No se guarda desde qué dirección ni con qué navegador entra cada persona
  databaseHooks: {
    session: {
      create: { before: async () => ({ data: { ipAddress: undefined, userAgent: undefined } }) },
    },
  },
  advanced: {
    cookiePrefix: PREFIJO_DE_COOKIES,
    database: {
      generateId: "serial", // Los id los asigna la base de datos
      validateSchema: false, // Faltan a propósito columnas que no usamos: IP, navegador y tokens de Google
    },
  },
  // Solo el mensaje: los demás argumentos pueden traer datos personales
  logger: { log: (nivel, mensaje) => console.log(`[acceso] ${nivel}: ${mensaje}`) },
});
