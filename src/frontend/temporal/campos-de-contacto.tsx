type Props = { nombre: string; apellidos: string; telefono: string };

export function leerDatosDeContacto(formulario: FormData) {
  return {
    nombre: String(formulario.get("nombre") ?? ""),
    apellidos: String(formulario.get("apellidos") ?? ""),
    telefono: String(formulario.get("telefono") ?? ""),
  };
}

export function CamposDeContacto({ nombre, apellidos, telefono }: Props) {
  return (
    <>
      <label htmlFor="nombre">Nombre</label>
      <input id="nombre" name="nombre" defaultValue={nombre} autoComplete="given-name" required className="border p-2" />
      <label htmlFor="apellidos">Apellidos</label>
      <input
        id="apellidos"
        name="apellidos"
        defaultValue={apellidos}
        autoComplete="family-name"
        required
        className="border p-2"
      />
      <label htmlFor="telefono">Teléfono</label>
      <input
        id="telefono"
        name="telefono"
        type="tel"
        defaultValue={telefono}
        autoComplete="tel"
        required
        className="border p-2"
      />
    </>
  );
}
