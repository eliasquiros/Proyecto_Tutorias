import { Form, useLocation } from "react-router";

export function BotonDeGoogle() {
  const { search } = useLocation();

  return (
    // reloadDocument navega sin JavaScript de por medio, porque el destino es otro sitio
    <Form method="post" action={`/entrar/google${search}`} reloadDocument className="mt-4 grid">
      <button className="border p-2">Continuar con Google</button>
    </Form>
  );
}
