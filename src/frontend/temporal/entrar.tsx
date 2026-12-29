import { data, Form, Link, redirect, useLocation, useNavigation } from "react-router";
import { entrarConContrasena, obtenerDestinoSeguro } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/entrar";

export async function action({ request }: Route.ActionArgs) {
  const formulario = await request.formData();
  const { cookies, error } = await entrarConContrasena(
    request,
    String(formulario.get("correoOUsername") ?? ""),
    String(formulario.get("contrasena") ?? ""),
  );
  if (!cookies) return data({ error }, { status: 400 });
  const volverA = new URL(request.url).searchParams.get("volverA");
  throw redirect(obtenerDestinoSeguro(volverA), { headers: cookies });
}

export default function Entrar({ actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";
  const { search } = useLocation();

  return (
    <>
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <Form method="post" className="mt-4 grid gap-2">
        <label htmlFor="correoOUsername">Correo o nombre de usuario</label>
        <input
          id="correoOUsername"
          name="correoOUsername"
          autoComplete="username"
          autoCapitalize="none"
          required
          className="border p-2"
        />
        <label htmlFor="contrasena">Contraseña</label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          autoComplete="current-password"
          required
          className="border p-2"
        />
        <button disabled={enviando} className="border p-2">{enviando ? "Entrando…" : "Entrar"}</button>
      </Form>
      {actionData && <p role="alert" className="mt-4">{actionData.error}</p>}
      <p className="mt-4 flex gap-4">
        <Link to={`/registro${search}`} className="underline">Crear cuenta</Link>
        <Link to={`/recuperar-contrasena${search}`} className="underline">Olvidé mi contraseña</Link>
      </p>
    </>
  );
}
