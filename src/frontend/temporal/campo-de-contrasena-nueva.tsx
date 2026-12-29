export function CampoDeContrasenaNueva({ etiqueta }: { etiqueta: string }) {
  return (
    <>
      <label htmlFor="contrasena">{etiqueta}</label>
      <input
        id="contrasena"
        name="contrasena"
        type="password"
        minLength={10}
        maxLength={128}
        autoComplete="new-password"
        aria-describedby="ayudaDeContrasena"
        required
        className="border p-2"
      />
      <p id="ayudaDeContrasena" className="text-sm">
        Usá 10 caracteres o más, con al menos 2 números y un símbolo, como ! o #. Evitá tu nombre, tu correo, palabras
        como «contraseña» y series como 12345.
      </p>
    </>
  );
}
