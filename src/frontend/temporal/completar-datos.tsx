import { data, Form, redirect, useNavigation } from "react-router";
import {
  completarDatos,
  exigirUsuarioPorCompletar,
  obtenerDestinoSeguro,
} from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/completar-datos";
import { AceptarCondiciones, CamposPersonales, leerDatosPersonales } from "./campos-personales";

export async function loader({ request }: Route.LoaderArgs) {
  const { nombre, apellidos, correo } = await exigirUsuarioPorCompletar(request);
  return { nombre, apellidos, correo };
}

export async function action({ request }: Route.ActionArgs) {
  const { id } = await exigirUsuarioPorCompletar(request);
  const formulario = await request.formData();
  const { error } = await completarDatos(
    request,
    id,
    leerDatosPersonales(formulario),
    formulario.has("aceptaCondiciones"),
  );
  if (error) return data({ error }, { status: 400 });
  throw redirect(obtenerDestinoSeguro(new URL(request.url).searchParams.get("volverA")));
}

export default function CompletarDatos({ loaderData, actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";
  const { nombre, apellidos, correo } = loaderData;

  return (
    <>
      <h1 className="text-2xl font-semibold">Completá tus datos</h1>
      <p className="mt-2">
        Entraste con {correo}. Tu nombre sirve para que el tutor sepa quién sos, y la fecha de nacimiento, para confirmar
        tu edad. No necesitás crear una contraseña.
      </p>
      <Form method="post" className="mt-4 grid gap-2">
        <CamposPersonales nombre={nombre} apellidos={apellidos} />
        <AceptarCondiciones />
        <button disabled={enviando} className="border p-2">{enviando ? "Guardando…" : "Continuar"}</button>
      </Form>
      {actionData && <p role="alert" className="mt-4">{actionData.error}</p>}
    </>
  );
}
