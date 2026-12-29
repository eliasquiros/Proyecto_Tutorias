import { terminarIngresoConGoogle } from "~/backend/modules/cuentas/cuentas.service";
import type { Route } from "./+types/regreso-de-google";

export const loader = ({ request }: Route.LoaderArgs) => terminarIngresoConGoogle(request);
