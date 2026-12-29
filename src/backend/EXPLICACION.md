# Cómo está organizado el backend

El backend es la parte que el usuario no ve: aplica las reglas del servicio, guarda los datos y se comunica con servicios externos, como el de correos. Las pantallas están en [src/frontend](../frontend/EXPLICACION.md).

Por ahora funcionan las cuentas y el envío de correos. Las demás carpetas están creadas y se llenan a medida que se construye cada historia.

## Qué hay en cada lugar

| Lugar | Para qué sirve |
|---|---|
| `worker.ts` | Es la puerta de entrada: recibe cada visita, la pasa a la página que corresponde y agrega protecciones a la respuesta |
| `errores.ts` | Describe un error para los registros sin incluir datos personales ni tokens |
| `db/` | La conexión con la base de datos y la definición de sus tablas |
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
| `administracion/` | Cursos, precios, tareas pendientes y métricas |

Dentro de un módulo no se crean más carpetas. El trabajo se divide en dos archivos principales:

- **`reservas.service.ts`** decide. Por ejemplo, si un horario todavía se puede reservar.
- **`reservas.repository.ts`** consulta y guarda. Es el único que habla con la base de datos.

Si una parte crece o necesita probarse sola, va en otro archivo del mismo módulo. En `cuentas/`, `cuentas.auth.ts` configura la herramienta de inicio de sesión (Better Auth), `cuentas.validacion.ts` revisa lo que escribe el usuario y `cuentas.contrasena.ts` decide si una contraseña es difícil de adivinar. Las pruebas van junto al archivo que comprueban y terminan en `.test.ts`.

## Las tablas

- **`schema.sql`** crea la base de datos completa, con sus reglas. Es la referencia: si algo no coincide, manda este archivo.
- **`esquema.ts`** describe para el código solo las tablas que ya usa. Al cambiar una de ellas, se cambian ambos archivos.

## Ejemplo: alguien reserva una sesión

1. La página envía los datos a `reservas.service.ts`.
2. El `service` revisa que la reserva cumpla las reglas.
3. Si todo está bien, `reservas.repository.ts` la guarda en la base de datos.
4. El resultado vuelve a la página, que se lo muestra al estudiante.

## Reglas para mantener el orden

- Si un módulo necesita algo de otro, se lo pide a su `service`, nunca a su `repository`. Así, las reglas de cada tema se cumplen siempre.
- Lo que un `service` devuelve a una página puede llegar al navegador. Devuelve solo lo que la página muestra, nunca tokens de sesión.
- Los archivos de `integrations/` solo envían y reciben. Decidir cuándo mandar un correo le toca al módulo.
- Si agregas, mueves o quitas una carpeta, actualiza este documento en el mismo cambio.
