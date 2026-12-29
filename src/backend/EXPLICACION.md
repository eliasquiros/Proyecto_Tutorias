# Cómo está organizado el backend

El backend es la parte que el usuario no ve: aplica las reglas del servicio, guarda los datos y se comunica con servicios externos, como el de correos. Las pantallas están en [src/frontend](../frontend/EXPLICACION.md).

Por ahora solo funciona `worker.ts`. Las demás carpetas están creadas y se llenan a medida que se construye cada historia.

## Qué hay en cada lugar

| Lugar | Para qué sirve |
|---|---|
| `worker.ts` | Es la puerta de entrada: recibe cada visita y la pasa a la página que corresponde |
| `db/` | La conexión con la base de datos, la definición de sus tablas y el historial de cambios |
| `integrations/` | La comunicación con servicios externos, con un archivo por servicio (por ejemplo, correos o archivos) |
| `modules/` | Las reglas del servicio, separadas por tema |

## Los módulos

Cada carpeta dentro de `modules/` se ocupa de un tema:

| Módulo | De qué se ocupa |
|---|---|
| `cuentas/` | Entrar, salir, roles y datos personales |
| `tutores/` | Postulaciones, perfiles, horarios y reseñas |
| `reservas/` | Sesiones individuales y en grupo, cancelaciones y asistencia |
| `pagos/` | Comprobantes, confirmaciones, devoluciones y pagos a tutores |
| `administracion/` | Cursos, precios, lugares, tareas pendientes y métricas |

Dentro de un módulo no se crean más carpetas. El trabajo se divide en dos tipos de archivo:

- **`reservas.service.ts`** decide. Por ejemplo, si un horario todavía se puede reservar.
- **`reservas.repository.ts`** consulta y guarda. Es el único que habla con la base de datos.

## Ejemplo: alguien reserva una sesión

1. La página envía los datos a `reservas.service.ts`.
2. El `service` revisa que la reserva cumpla las reglas.
3. Si todo está bien, `reservas.repository.ts` la guarda en la base de datos.
4. El resultado vuelve a la página, que se lo muestra al estudiante.

## Reglas para mantener el orden

- Si un módulo necesita algo de otro, se lo pide a su `service`, nunca a su `repository`. Así, las reglas de cada tema se cumplen siempre.
- Los archivos de `integrations/` solo envían y reciben. Decidir cuándo mandar un correo le toca al módulo.
- Si agregas, mueves o quitas una carpeta, actualiza este documento en el mismo cambio.
