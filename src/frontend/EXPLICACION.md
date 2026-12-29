# Cómo está organizado el frontend

El frontend es lo que el usuario ve y usa: páginas, botones y formularios. Las reglas del servicio y los datos están en [src/backend](../backend/EXPLICACION.md).

Por ahora hay una página de inicio provisional, una pantalla de error y pantallas de prueba para las cuentas.

## Qué hay en cada lugar

| Lugar | Para qué sirve |
|---|---|
| `routes.ts` | La lista de direcciones del sitio y la página que abre cada una |
| `routes/` | Las páginas, con un archivo por página. También las direcciones sin pantalla, como el regreso de Google |
| `temporal/` | Pantallas simples, sin diseño, para probar el backend. Cada una se borra cuando existe su página definitiva en `routes/` |
| `components/` | Piezas que se repiten en varias páginas, como botones o tarjetas, y las que vienen de shadcn/ui |
| `root.tsx` | Lo que comparten todas las páginas y la pantalla que aparece cuando algo falla |
| `entry.server.tsx` | Prepara cada página en el servidor antes de enviarla al navegador |
| `app.css` | Los estilos generales y la configuración de Tailwind |

## Qué contiene una página

Un archivo de `routes/` puede tener hasta tres partes:

- **El componente:** lo que se ve en pantalla.
- **`loader`:** pide los datos que la página necesita para mostrarse.
- **`action`:** recibe lo que el usuario envía en un formulario.

`loader` y `action` se ejecutan en el servidor. Revisan los datos recibidos y llaman al `service` del módulo que corresponde en el backend.

## Cómo agregar una página

1. Crea su archivo en `routes/`.
2. Agrega su dirección en `routes.ts`.
3. Si necesita datos, pídelos a un `service` del backend desde `loader` o `action`.

## Reglas para mantener el orden

- Las páginas no deciden reglas del servicio ni consultan la base de datos. Eso le toca al backend.
- Una pieza que usa una sola página se queda en el archivo de esa página. Pasa a `components/` cuando otra página la necesita.
- Las pantallas se diseñan primero para celular.
- Si agregas, mueves o quitas una carpeta, actualiza este documento en el mismo cambio.
