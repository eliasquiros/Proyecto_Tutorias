import { data, Form, useNavigation } from "react-router";
import { registrarse } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/registro";
import { CamposDeContacto, leerDatosDeContacto } from "./campos-de-contacto";

export async function action({ request }: Route.ActionArgs) {
  const formulario = await request.formData();
  const { error } = await registrarse(
    request,
    {
      ...leerDatosDeContacto(formulario),
      correo: String(formulario.get("correo") ?? ""),
      username: String(formulario.get("username") ?? ""),
      contrasena: String(formulario.get("contrasena") ?? ""),
      fechaNacimiento: String(formulario.get("fechaNacimiento") ?? ""),
      codigoDeInvitacion: String(formulario.get("codigoDeInvitacion") ?? ""),
    },
    formulario.has("aceptaCondiciones"),
    new URL(request.url).searchParams.get("volverA"),
  );
  return data({ error }, { status: error ? 400 : 200 });
}

export default function Registro({ actionData }: Route.ComponentProps) {
  const enviando = useNavigation().state !== "idle";
  const registroEnviado = Boolean(actionData && !actionData.error);

  return (
    <>
      <h1 className="text-2xl font-semibold">{registroEnviado ? "Confirmá tu correo" : "Crear cuenta"}</h1>
      {registroEnviado && (
        <div role="status" className="mt-4 grid gap-2">
          <p>
            Ya casi terminás. Te enviamos un correo con un enlace para confirmar tu cuenta, que vence en 24 horas. Si no
            llega, revisá el correo no deseado.
          </p>
          <button form="formularioDeRegistro" disabled={enviando} className="border p-2">
            {enviando ? "Enviando…" : "Enviar otro correo"}
          </button>
        </div>
      )}
      {/* Se oculta en lugar de quitarse, para poder enviar otro correo sin escribir todo de nuevo */}
      <div hidden={registroEnviado}>
        <p className="mt-2">
          Tu nombre y teléfono sirven para que el tutor o el equipo te contacten sobre tus sesiones. Con el correo o el
          nombre de usuario y la contraseña vas a poder entrar. La fecha de nacimiento sirve para confirmar tu edad.
        </p>
        <Form id="formularioDeRegistro" method="post" className="mt-4 grid gap-2">
          <CamposDeContacto nombre="" apellidos="" telefono="" />
          <label htmlFor="fechaNacimiento">Fecha de nacimiento</label>
          <input
            id="fechaNacimiento"
            name="fechaNacimiento"
            type="date"
            autoComplete="bday"
            required
            className="border p-2"
          />
          <label htmlFor="correo">Correo</label>
          <input id="correo" name="correo" type="email" autoComplete="email" required className="border p-2" />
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
          <button disabled={enviando} className="border p-2">{enviando ? "Registrando…" : "Registrarme"}</button>
        </Form>
        {actionData?.error && <p role="alert" className="mt-4">{actionData.error}</p>}
      </div>
    </>
  );
}
