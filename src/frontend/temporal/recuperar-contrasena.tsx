import { data, Form, useNavigation } from "react-router";
import { pedirCambioDeContrasena } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/recuperar-contrasena";

export async function action({ request }: Route.ActionArgs) {
  const formulario = await request.formData();
  const volverA = new URL(request.url).searchParams.get("volverA");
  const { error } = await pedirCambioDeContrasena(
    request,
    String(formulario.get("correo") ?? ""),
    volverA,
  );
  return data({ error }, { status: error ? 400 : 200 });
}

export default function RecuperarContrasena({ actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";

  return (
    <>
      <h1 className="text-2xl font-semibold">Recuperar mi contraseña</h1>
      <Form method="post" className="mt-4 grid gap-2">
        <label htmlFor="correo">Correo</label>
        <input id="correo" name="correo" type="email" autoComplete="email" required className="border p-2" />
        <button disabled={enviando} className="border p-2">
          {enviando ? "Enviando…" : "Enviarme un enlace"}
        </button>
      </Form>
      {actionData?.error && <p role="alert" className="mt-4">{actionData.error}</p>}
      {actionData && !actionData.error && (
        <p role="status" className="mt-4">
          Si ese correo tiene una cuenta, te llegará un enlace para crear una contraseña nueva. Sirve una sola vez
          y vence en 15 minutos. Si no llega, revisá el correo no deseado o esperá un minuto y pedí otro.
        </p>
      )}
    </>
  );
}
