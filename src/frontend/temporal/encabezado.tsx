import { Form, Link, Outlet } from "react-router";
import { pareceTenerSesion } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/encabezado";

export function loader({ request }: Route.LoaderArgs) {
  return { haySesion: pareceTenerSesion(request) };
}

export default function Encabezado({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <header className="flex gap-4 border-b p-4">
        <Link to="/">Inicio</Link>
        {loaderData.haySesion ? (
          <>
            <Link to="/mi-cuenta">Mi cuenta</Link>
            {/* reloadDocument recarga la página y borra de la memoria los datos privados */}
            <Form method="post" action="/salir" reloadDocument>
              <button className="underline">Salir</button>
            </Form>
          </>
        ) : (
          <>
            <Link to="/entrar">Entrar</Link>
            <Link to="/entrar/enlace">Crear cuenta</Link>
          </>
        )}
      </header>
      <div className="mx-auto max-w-xl p-4">
        <Outlet />
      </div>
    </>
  );
}
