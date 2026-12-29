# Modelo de datos del MVP

Describe qué guarda la plataforma y cómo se relaciona. Es el modelo **conceptual acordado en diciembre de 2026**, no lo que ya está construido. Su versión en SQL está en `src/backend/db/schema.sql`, en la rama `Develop`. Las reglas del servicio están en [HISTORIAS_DE_USUARIO.md](HISTORIAS_DE_USUARIO.md) y las herramientas en [ARQUITECTURA.md](ARQUITECTURA.md).

## Las ideas principales

- **Un tutor es un usuario con datos adicionales.** Todos se registran igual; `tutores` extiende a `usuarios` uno a uno.
- **El rol da permisos, no dice quién es tutor.** Solo hay `usuario`, que es el rol por defecto, y `administrador`. Se es tutor de un curso cuando ese curso está aprobado en `tutores_cursos`.
- **Una sesión es la tutoría; una reserva une a una persona con ella.** Las reservas se guardan en `usuarios_sesiones`: una sesión individual tiene una fila y una grupal, hasta cuatro. Así se sabe quiénes forman un grupo.
- **El dinero cuelga de la reserva, nunca del grupo.** Así se sabe quién pagó y a quién devolverle.

El camino de una tutoría es:

| `horarios` | `sesiones` | `usuarios_sesiones` | `pagos` |
|---|---|---|---|
| Cuándo puede el tutor | Qué tutoría se dará | Quién va a asistir | Qué dinero se envió |

## Relaciones

**Oferta y reserva**

```mermaid
erDiagram
  roles ||--o{ usuarios : "tiene"
  usuarios |o--o{ usuarios : "invita a"
  usuarios ||--o{ suspensiones : "puede tener"
  usuarios ||--o| tutores : "puede ser"
  usuarios ||--o{ usuarios_sesiones : "hace"
  tutores ||--o{ tutores_cursos : "enseña"
  cursos ||--o{ tutores_cursos : "es enseñado en"
  tutores ||--o{ horarios : "publica"
  horarios ||--o{ sesiones : "se ocupa con"
  cursos ||--o{ sesiones : "es el tema de"
  sesiones ||--o| grupos : "puede ser"
  sesiones ||--|{ usuarios_sesiones : "agrupa"
```

**Dinero y cierre**

```mermaid
erDiagram
  sesiones ||--|{ usuarios_sesiones : "agrupa"
  sesiones ||--o{ materiales : "comparte"
  sesiones ||--o| cancelaciones_sesion : "puede tener"
  usuarios_sesiones ||--o| cancelaciones_reserva : "puede tener"
  sesiones ||--o{ reportes : "puede tener"
  sesiones ||--o| pagos_a_tutores : "genera"
  usuarios_sesiones ||--o{ pagos : "se paga con"
  usuarios_sesiones ||--o{ devoluciones : "puede generar"
  cuentas_sinpe |o--o{ devoluciones : "recibe"
  cuentas_sinpe ||--o{ tutores : "es de"
  usuarios_sesiones ||--o| resenas : "recibe"
  usuarios_sesiones |o--o| descuentos : "usa"
  usuarios ||--o{ descuentos : "recibe"
  motivos_descuento ||--o{ descuentos : "explica"
```

Los diagramas no muestran `credenciales`, `accesos`, `registros_pendientes` ni `recuperaciones_contrasena`, que solo sirven para entrar a la cuenta, ni `auditoria`. Un usuario puede tener varias credenciales y varios accesos.

## Tablas

Todas tienen un identificador. Cuándo se creó o editó cada registro está en `auditoria`; una tabla solo guarda una fecha si alguna regla la usa. La flecha **→** indica una relación con otra tabla.

### Cuentas

| Tabla | Qué guarda |
|---|---|
| `roles` | Nombre: `usuario` o `administrador` |
| `usuarios` | Número de 9 dígitos al azar que lo identifica, → rol, si está activo (falso si eliminó su cuenta), nombre, apellidos, correo (único), username (único), fecha de nacimiento, cuándo aceptó las condiciones, código de invitación (único, 6 dígitos), → usuario que lo invitó (opcional) |
| `suspensiones` | → usuario, motivo, → quién lo suspendió, desde cuándo y cuándo se levantó. Está suspendido si tiene una sin levantar |
| `credenciales` | → usuario, proveedor (contraseña o Google), hash de la contraseña |
| `accesos` | → usuario, token, inicio, vencimiento. Es la sesión de la cuenta; se llama así para no confundirla con la tutoría |
| `registros_pendientes` | Los datos de quien se registró y no ha confirmado su correo, con el hash de su enlace y el de su contraseña. Se borra al confirmar o después de vencer |
| `recuperaciones_contrasena` | Hash del enlace enviado, → usuario, vencimiento. Se borra al usarse o después de vencer |

### Oferta

| Tabla | Qué guarda |
|---|---|
| `cuentas_sinpe` | Teléfono y titular. La usan los tutores y quien recibe una devolución |
| `tutores` | → usuario, presentación, foto, modalidad, teléfono de contacto, → cuenta SINPE |
| `cursos` | Nombre, precio individual, precio por persona con 4 y con 3, activo |
| `tutores_cursos` | → tutor, → curso, nota, prueba de la nota, estado, motivo de rechazo, → quién la revisó y cuándo |
| `horarios` | → tutor, inicio, fin, modalidad, acepta grupo |

### Reservas

| Tabla | Qué guarda |
|---|---|
| `sesiones` | → horario, → curso, precio por persona, estado |
| `grupos` | Solo si la sesión es grupal: → sesión, → organizador, código, fecha límite |
| `cancelaciones_sesion` | → sesión, motivo, → quién canceló y cuándo |
| `usuarios_sesiones` | La reserva: → sesión, → estudiante, estado, fecha límite de pago, temas a repasar, aceptó seguir con 3, asistencia |
| `cancelaciones_reserva` | → reserva, motivo, → quién canceló y cuándo. Si se cancela la sesión completa, el motivo está solo en `cancelaciones_sesion` |
| `materiales` | → sesión, tipo (`llamada` o `material`), título, enlace. La llamada la ve quien tiene la reserva confirmada; el material, quien asistió |

### Dinero

| Tabla | Qué guarda |
|---|---|
| `pagos` | → reserva, monto esperado, monto recibido, número y archivo del comprobante, cuándo se envió, estado, motivo de rechazo, → quién lo revisó y cuándo |
| `devoluciones` | → reserva, monto, motivo, → cuenta SINPE y fecha límite (vacías hasta que el estudiante la indica), referencia, → quién la hizo y cuándo (vacíos hasta que se envía) |
| `pagos_a_tutores` | → sesión, monto total, comisión, referencia, → quién pagó y cuándo (vacíos hasta que se paga) |
| `motivos_descuento` | Nombre (por ejemplo, tutor ausente, amigo invitado o bienvenida), monto habitual, días de validez, activo |
| `descuentos` | → usuario, → motivo, monto, vencimiento, → reserva que lo originó (opcional), → reserva donde se usó (vacía hasta usarlo) |

### Después de la sesión

| Tabla | Qué guarda |
|---|---|
| `resenas` | → reserva, calificación de 1 a 5, comentario, motivo y → quién la ocultó |
| `reportes` | → sesión, → autor, tipo, descripción, cuándo se envió, solución y → quién lo atendió (vacíos hasta que se resuelve) |

### Auditoría

| Tabla | Qué guarda |
|---|---|
| `auditoria` | Tabla, registro, acción (`crear`, `editar` o `borrar`) y cuándo. La base la llena sola. No guarda los valores, que pueden ser datos personales, ni quién hizo el cambio: lo que requiere un responsable lo guarda su propia tabla |

## Diferencia entre individual y grupal

| | Individual | Grupal |
|---|---|---|
| Reservas que admite | 1 | Hasta 4 |
| Fila en `grupos` | No tiene | Tiene una |
| Se confirma cuando | Se aprueba su pago | Se aprueban los 4 pagos, o los 3 aceptan y pagan la diferencia |

Contar reservas no basta para distinguirlas: un grupo recién creado también tiene una sola.

## Reglas que debe garantizar la base

Se cumplen aunque dos personas actúen al mismo tiempo.

- **Horarios:** un tutor no tiene horarios que choquen.
- **Sesiones:** un horario tiene una sola sesión activa, y una sesión, un solo enlace de llamada. Las canceladas o vencidas quedan como historial.
- **Cuentas eliminadas:** la fila se conserva para no perder pagos ni reservas, pero puede quedar sin correo ni datos personales. Mientras está activa, el correo es obligatorio.
- **Suspensiones:** un usuario tiene una sola vigente, y nadie se suspende a sí mismo.
- **Reservas:** una persona tiene una sola reserva por sesión, y un grupo no pasa de 4 reservas vigentes.
- **Reseñas:** una reserva tiene una sola reseña.
- **Invitaciones:** un código sirve para 2 personas en total, y nadie usa el suyo.
- **Descuentos:** cada uno se usa una sola vez, una reserva usa solo uno, y una misma reserva no origina dos veces el mismo descuento para la misma persona.
- **Cancelaciones:** la sesión, sus reservas y sus devoluciones se guardan juntas o no se guarda ninguna.

## Normalización

Las tablas cumplen hasta la cuarta forma normal, salvo las copias de la sección siguiente.

- **Primera:** cada columna guarda un solo valor. Por eso un registro sin confirmar tiene su tabla, y no un texto con todos los datos juntos.
- **Segunda:** cada dato depende de la llave completa. Por ejemplo, la nota de `tutores_cursos` depende del tutor y del curso, no de uno solo.
- **Tercera:** ningún dato depende de otro que no sea la llave. Por eso el precio por persona está en `sesiones`, y no en cada reserva.
- **Cuarta:** ninguna tabla mezcla dos listas independientes. Los cursos y los horarios de un tutor están separados porque no dependen entre sí.

## Datos que se copian a propósito

- **Precio en `sesiones` y monto en `descuentos`:** si cambian en `cursos` o `motivos_descuento`, lo ya entregado no se altera.
- **Estado de `sesiones` y `usuarios_sesiones`:** en parte se deduce de los pagos y las cancelaciones, pero la base lo necesita para no apartar dos veces un horario o un cupo. Se cambia siempre junto con ellos.
- **`cuenta_en_proveedor` en `credenciales`:** con contraseña repite el id del usuario, porque así lo busca Better Auth.

## Datos que no se guardan porque se calculan

- **Faltas:** salen de las cancelaciones con menos de 8 horas y de las ausencias.
- **Modalidad de una sesión:** es la de su horario. Pasarla a virtual cambia el horario.
- **Estado de una devolución, un pago a tutor o un reporte:** depende de qué datos ya tiene.
- **Lo que recibe un tutor:** el monto total menos la comisión. Se le puede pagar 3 días después de terminar la sesión.
- **Si alguien está suspendido:** depende de si tiene una suspensión sin levantar. Es distinto de no estar activo: quien está suspendido puede entrar, pero no reservar ni publicar horarios.
- **Si un correo está confirmado:** siempre lo está, porque la cuenta se crea al confirmarlo.
- **Horario libre u ocupado:** depende de si tiene una sesión activa.
- **Si alguien es tutor:** depende de sus cursos aprobados.

## Cuidados con los datos

- **Rol:** ningún formulario lo muestra ni lo acepta. El primer administrador se asigna directamente en la base; después, solo otro administrador puede nombrar a uno.
- **Administradores:** nadie aprueba su propio pago ni su propia postulación como tutor.
- **Contraseñas:** solo se guarda su hash.
- **Código de invitación:** se genera al azar. Si no existe o ya se agotó, el mensaje es el mismo y nunca dice de quién es.

## Lo que falta definir

- **Lugares:** por ahora no se guardan. Antes de ofrecer sesiones presenciales hay que decidir cómo se indica el lugar (HU-17, HU-41, HU-58) y quién paga el espacio (P12).
- **HU-47** necesitará guardar el segundo paso de los administradores, según cómo se proteja su panel.
- **HU-15**, avisos de nuevos horarios, es deseable y no tiene tabla todavía.
