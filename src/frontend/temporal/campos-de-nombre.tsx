type Props = { nombre: string; apellidos: string };

export function leerNombreCompleto(formulario: FormData) {
  return {
    nombre: String(formulario.get("nombre") ?? ""),
    apellidos: String(formulario.get("apellidos") ?? ""),
  };
}

export function CamposDeNombre({ nombre, apellidos }: Props) {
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
    </>
  );
}
