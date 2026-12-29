import { env, waitUntil } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink } from "better-auth/plugins";
import { baseDeDatos } from "~/backend/db/conexion";
import { accesos, credenciales, usuarios, verificaciones } from "~/backend/db/esquema";
import { enviarCorreo } from "~/backend/integrations/correo";

export const PREFIJO_DE_COOKIES = "tutorias";
const MINUTOS_DE_VALIDEZ_DEL_ENLACE = 15;

// Se usa solo desde el servidor. No publicar `auth.handler`: sus rutas devuelven el token de sesión.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(baseDeDatos, {
    provider: "pg",
    schema: { user: usuarios, session: accesos, account: credenciales, verification: verificaciones },
  }),
  // Las cuentas solo se crean al confirmar el correo con un enlace
  emailAndPassword: { enabled: true, disableSignUp: true },
  user: {
    additionalFields: {
      apellidos: { type: "string", required: false, input: false },
      username: { type: "string", required: false, input: false },
      telefono: { type: "string", required: false, input: false },
      condicionesAceptadasEn: { type: "date", required: false, input: false },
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
  plugins: [
    magicLink({
      expiresIn: MINUTOS_DE_VALIDEZ_DEL_ENLACE * 60,
      storeToken: "hashed",
      sendMagicLink({ email, token, metadata }) {
        const enlace = new URL("/entrar/confirmar", env.BETTER_AUTH_URL);
        enlace.searchParams.set("token", token);
        enlace.searchParams.set("volverA", metadata?.volverA);
        // Se envía después de responder, para que la demora del correo no se note en la respuesta
        waitUntil(
          enviarCorreo({
            destinatario: email,
            asunto: "Tu enlace para entrar a Tutorías",
            texto: `Abrí este enlace para entrar:\n${enlace}\n\nSirve una sola vez y vence en ${MINUTOS_DE_VALIDEZ_DEL_ENLACE} minutos.\nSi no lo pediste, ignorá este correo.`,
          }),
        );
      },
    }),
  ],
});
