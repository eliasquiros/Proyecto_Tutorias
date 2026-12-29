import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  // Interfaz de prueba: se reemplaza por las páginas definitivas en routes/
  layout("temporal/encabezado.tsx", [
    index("routes/home.tsx"),
    route("registro", "temporal/registro.tsx"),
    route("registro/confirmar", "temporal/confirmar-registro.tsx"),
    route("entrar", "temporal/entrar.tsx"),
    route("recuperar-contrasena", "temporal/recuperar-contrasena.tsx"),
    route("recuperar-contrasena/nueva", "temporal/nueva-contrasena.tsx"),
    route("mi-cuenta", "temporal/mi-cuenta.tsx"),
    route("salir", "temporal/salir.tsx"),
  ]),
] satisfies RouteConfig;
