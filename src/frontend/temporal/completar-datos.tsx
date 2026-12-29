import { data, Form, redirect, useNavigation } from "react-router";
import { completarDatos, exigirSesion, obtenerDestinoSeguro } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/completar-datos";
import { CamposDeContacto, leerDatosDeContacto } from "./campos-de-contacto";

function obtenerDestino(solicitud: Request) {
  return obtenerDestinoSeguro(new URL(solicitud.url).searchParams.get("volverA"));
}

async function exigirRegistroPendiente(solicitud: Request) {
  const usuario = await exigirSesion(solicitud);
  if (usuario.datosCompletos) throw redirect(obtenerDestino(solicitud));
  return usuario;
}

export async function loader({ request }: Route.LoaderArgs) {
  const { nombre } = await exigirRegistroPendiente(request);
  return { nombre };
}

export async function action({ request }: Route.ActionArgs) {
  const { id } = await exigirRegistroPendiente(request);
  const formulario = await request.formData();
  const { error } = await completarDatos(
    request,
    id,
    {
      ...leerDatosDeContacto(formulario),
      username: String(formulario.get("username") ?? ""),
      contrasena: String(formulario.get("contrasena") ?? ""),
      fechaNacimiento: String(formulario.get("fechaNacimiento") ?? ""),
      codigoDeInvitacion: String(formulario.get("codigoDeInvitacion") ?? ""),
    },
    formulario.has("aceptaCondiciones"),
  );
  if (error) return data({ error }, { status: 400 });
  throw redirect(obtenerDestino(request));
}

export default function CompletarDatos({ loaderData, actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";

  return (
    <>
      <h1 className="text-2xl font-semibold">Completá tus datos</h1>
      <p className="mt-2">
        Tu nombre y teléfono sirven para que el tutor o el equipo te contacten sobre tus sesiones. Con el nombre de
        usuario y la contraseña vas a poder entrar. La fecha de nacimiento sirve para confirmar tu edad.
      </p>
      <Form method="post" className="mt-4 grid gap-2">
        <CamposDeContacto nombre={loaderData.nombre} apellidos="" telefono="" />
        <label htmlFor="fechaNacimiento">Fecha de nacimiento</label>
        <input
          id="fechaNacimiento"
          name="fechaNacimiento"
          type="date"
          autoComplete="bday"
          required
          className="border p-2"
        />
        <label htmlFor="username">Nombre de usuario</label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          required
          className="border p-2"
        />
        <label htmlFor="contrasena">Contraseña (mínimo 10 caracteres)</label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          minLength={10}
          autoComplete="new-password"
          required
          className="border p-2"
        />
        <label htmlFor="codigoDeInvitacion">Código de invitación (opcional)</label>
        <input id="codigoDeInvitacion" name="codigoDeInvitacion" inputMode="numeric" className="border p-2" />
        <label>
          <input type="checkbox" name="aceptaCondiciones" required /> Acepto los términos y la política de privacidad
          (documentos pendientes, HU-04)
        </label>
        <button disabled={enviando} className="border p-2">{enviando ? "Guardando…" : "Continuar"}</button>
      </Form>
      {actionData && <p role="alert" className="mt-4">{actionData.error}</p>}
    </>
  );
}
