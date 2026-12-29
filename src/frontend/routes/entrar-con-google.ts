import { redirect } from "react-router";
import { iniciarIngresoConGoogle } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/entrar-con-google";

export const loader = () => redirect("/entrar");

export async function action({ request }: Route.ActionArgs) {
  const volverA = new URL(request.url).searchParams.get("volverA");
  const { direccionDeGoogle, cookies } = await iniciarIngresoConGoogle(request, volverA);
  throw redirect(direccionDeGoogle, { headers: cookies });
}
