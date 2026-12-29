import { data, Form, useNavigation } from "react-router";
import { editarDatos, exigirUsuario } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/mi-cuenta";
import { CamposDeContacto, leerDatosDeContacto } from "./campos-de-contacto";

export async function loader({ request }: Route.LoaderArgs) {
  const { nombre, apellidos, telefono, username, correo } = await exigirUsuario(request);
  return { nombre, apellidos, telefono, username, correo };
}

export async function action({ request }: Route.ActionArgs) {
  const { id } = await exigirUsuario(request);
  const { error } = await editarDatos(id, leerDatosDeContacto(await request.formData()));
  return data({ error }, { status: error ? 400 : 200 });
}

export default function MiCuenta({ loaderData, actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";
  const { nombre, apellidos, telefono, username, correo } = loaderData;

  return (
    <>
      <h1 className="text-2xl font-semibold">Mi cuenta</h1>
      <p className="mt-2">Nombre de usuario: {username}</p>
      <p>Correo: {correo}</p>
      <Form method="post" className="mt-4 grid gap-2">
        <CamposDeContacto nombre={nombre} apellidos={apellidos} telefono={telefono} />
        <button disabled={enviando} className="border p-2">{enviando ? "Guardando…" : "Guardar cambios"}</button>
      </Form>
      {actionData?.error && <p role="alert" className="mt-4">{actionData.error}</p>}
      {actionData && !actionData.error && <p role="status" className="mt-4">Tus datos se guardaron.</p>}
    </>
  );
}
