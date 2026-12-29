import { data, Form, Link, redirect, useNavigation } from "react-router";
import { cambiarContrasena, obtenerDestinoSeguro } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/nueva-contrasena";

export async function action({ request }: Route.ActionArgs) {
  const parametros = new URL(request.url).searchParams;
  const formulario = await request.formData();
  const { cookies, error } = await cambiarContrasena(
    request,
    parametros.get("token") ?? "",
    String(formulario.get("contrasena") ?? ""),
  );
  if (!cookies) return data({ error }, { status: 400 });
  throw redirect(obtenerDestinoSeguro(parametros.get("volverA")), { headers: cookies });
}

export default function NuevaContrasena({ actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";

  return (
    <>
      <h1 className="text-2xl font-semibold">Creá una contraseña nueva</h1>
      <p className="mt-2">Al guardarla vas a entrar a tu cuenta y se cerrarán las sesiones abiertas en otros dispositivos.</p>
      <Form method="post" className="mt-4 grid gap-2">
        <label htmlFor="contrasena">Contraseña nueva (mínimo 10 caracteres)</label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          minLength={10}
          autoComplete="new-password"
          required
          className="border p-2"
        />
        <button disabled={enviando} className="border p-2">{enviando ? "Guardando…" : "Guardar y entrar"}</button>
      </Form>
      {actionData && (
        <p role="alert" className="mt-4">
          {actionData.error} <Link to="/recuperar-contrasena" className="underline">Pedir otro enlace</Link>
        </p>
      )}
    </>
  );
}
