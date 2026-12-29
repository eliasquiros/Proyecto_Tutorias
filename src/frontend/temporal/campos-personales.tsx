import { CamposDeNombre, leerNombreCompleto } from "./campos-de-nombre";

type Props = { nombre?: string; apellidos?: string };

export function leerDatosPersonales(formulario: FormData) {
  return {
    ...leerNombreCompleto(formulario),
    username: String(formulario.get("username") ?? ""),
    fechaNacimiento: String(formulario.get("fechaNacimiento") ?? ""),
    codigoDeInvitacion: String(formulario.get("codigoDeInvitacion") ?? ""),
  };
}

export function CamposPersonales({ nombre = "", apellidos = "" }: Props) {
  return (
    <>
      <CamposDeNombre nombre={nombre} apellidos={apellidos} />
      <label htmlFor="fechaNacimiento">Fecha de nacimiento (tenés que haber cumplido 18 años)</label>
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
      <label htmlFor="codigoDeInvitacion">Código de invitación (opcional)</label>
      <input id="codigoDeInvitacion" name="codigoDeInvitacion" inputMode="numeric" className="border p-2" />
    </>
  );
}

export function AceptarCondiciones() {
  return (
    <label>
      <input type="checkbox" name="aceptaCondiciones" required /> Acepto los términos y la política de privacidad
      (documentos pendientes, HU-04)
    </label>
  );
}
