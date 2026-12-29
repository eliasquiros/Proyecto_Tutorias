import { data, Form, Link, redirect, useNavigation } from "react-router";
import { confirmarRegistro, obtenerDestinoSeguro } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/confirmar-registro";

export async function action({ request }: Route.ActionArgs) {
  const parametros = new URL(request.url).searchParams;
  const formulario = await request.formData();
  const { cookies, error } = await confirmarRegistro(
    request,
    parametros.get("token") ?? "",
    String(formulario.get("contrasena") ?? ""),
  );
  if (!cookies) return data({ error }, { status: 400 });
  throw redirect(obtenerDestinoSeguro(parametros.get("volverA")), { headers: cookies });
}

export default function ConfirmarRegistro({ actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";

  return (
    <>
      <h1 className="text-2xl font-semibold">Confirmá tu cuenta</h1>
      <Form method="post" className="mt-4 grid gap-2">
        <label htmlFor="contrasena">Escribí la contraseña que elegiste al registrarte</label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          autoComplete="current-password"
          required
          className="border p-2"
        />
        <button disabled={enviando} className="border p-2">{enviando ? "Confirmando…" : "Confirmar y entrar"}</button>
      </Form>
      {actionData && (
        <p role="alert" className="mt-4">
          {actionData.error} <Link to="/registro" className="underline">Volver al registro</Link>
        </p>
      )}
    </>
  );
}
