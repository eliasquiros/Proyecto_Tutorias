import { env } from "cloudflare:workers";

type Correo = { destinatario: string; asunto: string; texto: string };

const INTENTOS_DE_ENVIO = 2;

export async function enviarCorreo({ destinatario, asunto, texto }: Correo) {
  if (import.meta.env.DEV && !env.RESEND_API_KEY) {
    console.log(`\n--- Correo simulado para ${destinatario} ---\n${asunto}\n\n${texto}\n---\n`);
    return;
  }

  // La misma clave en ambos intentos evita que Resend envíe el correo dos veces
  const claveDeEnvio = crypto.randomUUID();
  let motivoDelFallo = "";

  for (let intento = 1; intento <= INTENTOS_DE_ENVIO; intento++) {
    try {
      const respuesta = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": claveDeEnvio,
        },
        body: JSON.stringify({ from: env.EMAIL_FROM, to: destinatario, subject: asunto, text: texto }),
      });
      if (respuesta.ok) return;
      motivoDelFallo = `Resend respondió ${respuesta.status}`;
    } catch {
      motivoDelFallo = "no hubo conexión con Resend";
    }
  }
  // Sin destinatario ni texto: el registro no debe guardar datos personales ni enlaces de acceso
  console.error(`No se pudo enviar un correo: ${motivoDelFallo}`);
}
