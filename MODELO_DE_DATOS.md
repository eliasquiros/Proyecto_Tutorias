# Modelo de datos del MVP

Describe qué guarda la plataforma y cómo se relaciona. Es el modelo **conceptual acordado en diciembre de 2026**, no lo que ya está construido. Las reglas del servicio están en [HISTORIAS_DE_USUARIO.md](HISTORIAS_DE_USUARIO.md) y las herramientas en [ARQUITECTURA.md](ARQUITECTURA.md).

## Las ideas principales

- **Un tutor es un usuario con datos adicionales.** Todos se registran igual; `tutores` extiende a `usuarios` uno a uno.
- **El rol da permisos, no dice quién es tutor.** Solo hay `usuario`, que es el rol por defecto, y `administrador`. Se es tutor de un curso cuando ese curso está aprobado en `tutor_cursos`.
- **Una sesión es la tutoría; una reserva es el lugar de una persona en ella.** Una sesión individual tiene una reserva y una grupal, hasta cuatro.
- **El dinero cuelga de la reserva, nunca del grupo.** Así se sabe quién pagó y a quién devolverle.

El camino de una tutoría es:

| `horarios` | `sesiones` | `reservas` | `pagos` |
|---|---|---|---|
| Cuándo puede el tutor | Qué tutoría se dará | Quién va a asistir | Qué dinero se envió |

## Relaciones

**Oferta y reserva**

```mermaid
erDiagram
  roles ||--o{ usuarios : "tiene"
  usuarios |o--o{ usuarios : "invita a"
  usuarios ||--o| tutores : "puede ser"
  usuarios ||--o{ reservas : "hace"
  tutores ||--o{ tutor_cursos : "enseña"
  cursos ||--o{ tutor_cursos : "es enseñado en"
  tutores ||--o{ horarios : "publica"
  lugares |o--o{ horarios : "recibe"
  horarios ||--o{ sesiones : "se ocupa con"
  cursos ||--o{ sesiones : "es el tema de"
  sesiones ||--|{ reservas : "agrupa"
```

**Dinero y cierre**

```mermaid
erDiagram
  sesiones ||--|{ reservas : "agrupa"
  sesiones ||--o{ materiales : "comparte"
  sesiones ||--o{ reportes : "puede tener"
  sesiones ||--o| pagos_a_tutores : "genera"
  reservas ||--o{ pagos : "se paga con"
  reservas ||--o{ devoluciones : "puede generar"
  reservas ||--o| resenas : "recibe"
  reservas |o--o| descuentos : "usa"
  usuarios ||--o{ descuentos : "recibe"
  motivos_descuento ||--o{ descuentos : "explica"
```

Los diagramas no muestran `credenciales`, `accesos` ni `verificaciones`, que solo sirven para entrar a la cuenta. Un usuario puede tener varias credenciales y varios accesos.

## Tablas

Todas tienen un identificador y su fecha de creación. La flecha **→** indica una relación con otra tabla.

### Cuentas

| Tabla | Qué guarda |
|---|---|
| `roles` | Nombre: `usuario` o `administrador` |
| `usuarios` | → rol, nombre, apellidos, correo (único), username (único), fecha de nacimiento, teléfono, cuándo aceptó las condiciones, código de invitación (único, 6 dígitos), → usuario que lo invitó (opcional), cuándo y por qué se suspendió |
| `credenciales` | → usuario, proveedor (contraseña o Google), hash de la contraseña |
| `accesos` | → usuario, token, vencimiento. Es la sesión de la cuenta; se llama así para no confundirla con la tutoría |
| `verificaciones` | Hash del enlace enviado al correo y su vencimiento |

### Oferta

| Tabla | Qué guarda |
|---|---|
| `tutores` | → usuario, presentación, foto, modalidad, teléfono de SINPE y su titular |
| `cursos` | Nombre, precio individual, precio por persona con 4 y con 3, activo |
| `tutor_cursos` | → tutor, → curso, nota, prueba de la nota, estado, motivo de rechazo, → quién la revisó y cuándo |
| `lugares` | Nombre, dirección, capacidad, costo, activo |
| `horarios` | → tutor, → lugar (vacío si es virtual), inicio, fin, modalidad, acepta grupo |

### Reservas

| Tabla | Qué guarda |
|---|---|
| `sesiones` | → horario, → curso, → lugar final, modalidad final, tipo (`individual` o `grupal`), estado, enlace de la llamada, código del grupo, fecha límite del grupo, costo del espacio, motivo de cancelación, → quién canceló y cuándo |
| `reservas` | → sesión, → estudiante, es organizador, estado, precio acordado, fecha límite de pago, temas a repasar, aceptó seguir con 3, asistencia, motivo de cancelación, → quién canceló y cuándo |
| `materiales` | → sesión, título, enlace |

### Dinero

| Tabla | Qué guarda |
|---|---|
| `pagos` | → reserva, monto esperado, monto recibido, número y archivo del comprobante, estado, motivo de rechazo, → quién lo revisó y cuándo |
| `devoluciones` | → reserva, monto, motivo, estado (`esperando datos`, `pendiente` o `realizada`), teléfono de SINPE y titular de quien la recibe, fecha límite, referencia, → quién la hizo y cuándo |
| `pagos_a_tutores` | → sesión, monto total, comisión, monto del tutor, desde cuándo se puede pagar, estado, referencia, → quién pagó y cuándo |
| `motivos_descuento` | Nombre (por ejemplo, tutor ausente, amigo invitado o bienvenida), monto habitual, días de validez, activo |
| `descuentos` | → usuario, → motivo, monto, vencimiento, → reserva que lo originó (opcional), → reserva donde se usó (vacía hasta usarlo) |

### Después de la sesión

| Tabla | Qué guarda |
|---|---|
| `resenas` | → reserva (única), calificación de 1 a 5, comentario, motivo y → quién la ocultó |
| `reportes` | → sesión, → autor, tipo, descripción, estado, solución, → quién lo atendió |

## Diferencia entre individual y grupal

| | `individual` | `grupal` |
|---|---|---|
| Reservas que admite | 1 | Hasta 4 |
| Código y fecha límite del grupo | Vacíos | Con datos |
| Se confirma cuando | Se aprueba su pago | Se aprueban los 4 pagos, o los 3 aceptan y pagan la diferencia |

El tipo se guarda porque contar reservas no basta: un grupo recién creado también tiene una sola.

## Reglas que debe garantizar la base

Se cumplen aunque dos personas actúen al mismo tiempo.

- **Horarios:** un tutor no tiene horarios que choquen, y un lugar no se usa dos veces a la misma hora.
- **Sesiones:** un horario tiene una sola sesión activa. Las canceladas o vencidas quedan como historial.
- **Reservas:** una persona tiene una sola reserva por sesión, y un grupo no pasa de 4 reservas vigentes.
- **Reseñas:** una reserva tiene una sola reseña.
- **Invitaciones:** un código sirve para 2 personas en total, y nadie usa el suyo.
- **Descuentos:** cada uno se usa una sola vez, una reserva usa solo uno, y una misma reserva no origina dos veces el mismo descuento para la misma persona.
- **Cancelaciones:** la sesión, sus reservas y sus devoluciones se guardan juntas o no se guarda ninguna.

## Datos que se copian a propósito

- **Precio en `reservas` y monto en `descuentos`:** si cambian en `cursos` o `motivos_descuento`, lo ya entregado no se altera.
- **SINPE en `devoluciones`:** el estudiante solo lo indica si va a recibir dinero, y queda registrado a dónde se envió.

## Datos que no se guardan porque se calculan

- **Faltas:** salen de las cancelaciones con menos de 8 horas y de las ausencias.
- **Horario libre u ocupado:** depende de si tiene una sesión activa.
- **Si alguien es tutor:** depende de sus cursos aprobados.

## Cuidados con los datos

- **Rol:** ningún formulario lo muestra ni lo acepta. El primer administrador se asigna directamente en la base; después, solo otro administrador puede nombrar a uno.
- **Administradores:** nadie aprueba su propio pago ni su propia postulación como tutor.
- **Contraseñas:** solo se guarda su hash.
- **Código de invitación:** se genera al azar. Si no existe o ya se agotó, el mensaje es el mismo y nunca dice de quién es.

## Lo que falta definir

- **P12** puede cambiar dónde se guarda el costo del espacio.
- **HU-47** necesitará guardar el segundo paso de los administradores, según cómo se proteja su panel.
- **HU-15**, avisos de nuevos horarios, es deseable y no tiene tabla todavía.
