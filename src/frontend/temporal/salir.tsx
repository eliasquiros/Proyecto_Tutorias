import { redirect } from "react-router";
import { cerrarSesion } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/salir";

export const loader = () => redirect("/");

export async function action({ request }: Route.ActionArgs) {
  throw redirect("/", { headers: await cerrarSesion(request) });
}
