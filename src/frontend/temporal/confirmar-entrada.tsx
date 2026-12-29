import { data, Form, Link, redirect, useLocation, useNavigation } from "react-router";
import { confirmarEnlaceDeAcceso, obtenerDestinoSeguro } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/confirmar-entrada";

export async function action({ request }: Route.ActionArgs) {
  const parametros = new URL(request.url).searchParams;
  const cookies = await confirmarEnlaceDeAcceso(request, parametros.get("token") ?? "");
  if (cookies) throw redirect(obtenerDestinoSeguro(parametros.get("volverA")), { headers: cookies });
  return data({ error: "Este enlace no es válido, venció o ya se usó. Pedí otro." }, { status: 400 });
}

// El enlace se usa al pulsar el botón y no al abrir la página,
// porque algunos antivirus abren los enlaces de los correos y lo gastarían.
export default function ConfirmarEntrada({ actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";
  const parametros = new URLSearchParams(useLocation().search);
  const volverA = encodeURIComponent(parametros.get("volverA") ?? "");

  return (
    <>
      <h1 className="text-2xl font-semibold">Confirmar entrada</h1>
      {actionData ? (
        <p role="alert" className="mt-4">
          {actionData.error} <Link to={`/entrar/enlace?volverA=${volverA}`} className="underline">Pedir otro enlace</Link>
        </p>
      ) : (
        <Form method="post" className="mt-4">
          <button disabled={enviando} className="border p-2">{enviando ? "Entrando…" : "Entrar a mi cuenta"}</button>
        </Form>
      )}
    </>
  );
}
