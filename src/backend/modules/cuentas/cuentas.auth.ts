import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { baseDeDatos } from "~/backend/db/conexion";
import { accesos, credenciales, usuarios } from "~/backend/db/esquema";
import { tieneCuentaActiva } from "./cuentas.repository";

export const PREFIJO_DE_COOKIES = "tutorias";

// Better Auth llena estos campos aunque la base no tenga su columna. Definidos así, los hooks pueden quitarlos
const fechaSinColumna = { type: "date", required: false, input: false } as const;

// Se usa solo desde el servidor. De `auth.handler` se publica únicamente el regreso de Google: sus otras
// rutas devuelven el token de sesión.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(baseDeDatos, {
    provider: "pg",
    schema: { user: usuarios, session: accesos, account: credenciales },
  }),
  // Con contraseña, las cuentas solo las crea confirmarRegistro, en cuentas.service.ts
  emailAndPassword: { enabled: true, disableSignUp: true },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      prompt: "select_account", // Permite elegir otra cuenta al reintentar
      mapProfileToUser: ({ given_name, family_name, name }) => ({ name: given_name ?? name, apellidos: family_name }),
    },
  },
  account: {
    storeStateStrategy: "cookie", // El ingreso en curso se guarda cifrado en el navegador, sin otra tabla
    updateAccountOnSignIn: false, // No se conservan los permisos que entrega Google
    // Si el correo ya tiene cuenta, Google entra a esa misma. Es seguro porque toda cuenta tiene su correo
    // confirmado, y Better Auth rechaza la unión si Google no confirmó el suyo
    accountLinking: { requireLocalEmailVerified: false },
    additionalFields: { createdAt: fechaSinColumna },
  },
  onAPIError: { errorURL: new URL("/entrar", env.BETTER_AUTH_URL).href },
  user: {
    additionalFields: {
      emailVerified: { type: "boolean", required: false, input: false },
      createdAt: fechaSinColumna,
      updatedAt: fechaSinColumna,
      apellidos: { type: "string", required: false },
      username: { type: "string", required: false, input: false },
      activo: { type: "boolean", required: false, input: false },
      condicionesAceptadasEn: { type: "date", required: false, input: false },
    },
  },
  // La sesión dura 7 días desde que se entra, sin renovarse
  session: { disableSessionRefresh: true },
  // Nadie entra a una cuenta eliminada, sin importar cómo lo intente. De quien entra no se guarda
  // desde qué dirección ni con qué navegador, ni cuándo cambió su acceso
  databaseHooks: {
    user: {
      create: {
        // Nadie crea una cuenta con un correo que Google no confirmó
        before: async ({ emailVerified }) =>
          emailVerified && {
            data: { emailVerified: undefined, image: undefined, createdAt: undefined, updatedAt: undefined },
          },
      },
      // Los usuarios solo se editan desde cuentas.repository.ts. Better Auth intentaría anotar en cada
      // ingreso con Google que el correo está confirmado, y no hay columna para eso
      update: { before: async () => false },
    },
    account: {
      create: {
        // Solo se guarda qué cuenta de Google es, no los permisos que entrega
        before: async () => ({
          data: {
            accessToken: undefined,
            refreshToken: undefined,
            idToken: undefined,
            accessTokenExpiresAt: undefined,
            refreshTokenExpiresAt: undefined,
            scope: undefined,
            createdAt: undefined,
            updatedAt: undefined,
          },
        }),
      },
    },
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
      validateSchema: false, // Faltan a propósito columnas que no usamos: IP, navegador, fechas, tokens de Google y si el correo está confirmado, que siempre lo está, y foto
    },
  },
  // Solo el mensaje: los demás argumentos pueden traer datos personales
  logger: { log: (nivel, mensaje) => console.log(`[acceso] ${nivel}: ${mensaje}`) },
});
