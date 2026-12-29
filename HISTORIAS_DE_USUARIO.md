# Historias de usuario del MVP

Describe qué necesita cada persona que usa la plataforma y para qué. Se basa en [MVP.md](MVP.md) y [ARQUITECTURA.md](ARQUITECTURA.md). Lo que se guarda de cada cosa está en [MODELO_DE_DATOS.md](MODELO_DE_DATOS.md).

## Cómo usar este documento

- **Las historias son las mismas para los dos integrantes.** Cada una se trabaja en conjunto: una persona se enfoca en la pantalla y la otra en lo que ocurre por detrás. Está terminada solo cuando se cumplen todos sus criterios.
- **No hay detalles técnicos.** Cada historia dice la necesidad, no cómo programarla.
- **Prioridad:**
  - **Esencial:** sin ella no se puede lanzar.
  - **Importante:** se puede lanzar sin ella porque el equipo lo resuelve a mano por un tiempo.
  - **Deseable:** puede esperar a que el piloto demuestre que hace falta.
- **Mientras tanto:** cómo se resuelve a mano hasta que la historia esté lista.
- **(P#):** depende de una decisión pendiente. Están al final del documento.

**Roles:** visitante (sin cuenta), estudiante, tutor y administrador. Se asume que una misma cuenta puede ser de estudiante y de tutor.

**Palabras que usamos siempre igual:**

| Palabra | Significado |
|---|---|
| Sesión | La tutoría. Para la cuenta decimos "entrar" y "salir" |
| Horario | Fecha y hora que un tutor publica como disponible |
| Reserva | El lugar de un estudiante en una sesión |
| Cupo | Espacio para una persona dentro de un grupo |
| Organizador, invitado, integrante | Quien crea el grupo, quien recibe el enlace y quien ya se unió |
| Pago aprobado | Pago que un administrador ya revisó y aceptó |
| Falta | Cancelar con menos de 8 horas o no presentarse |

---

## Épica 1. Conocer la plataforma

### HU-01. Entender el servicio
**Esencial** · Como visitante, quiero entender qué ofrece la plataforma y cuánto cuesta, para decidir si me sirve.
- La página inicial explica qué se ofrece, los pasos para reservar y los precios individual y grupal.
- Se puede buscar tutor desde la página inicial sin tener cuenta.
- Se indica que el servicio es independiente del TEC.

### HU-02. Contactar al equipo
**Importante** · Como visitante o usuario, quiero una forma de contactar al equipo, para resolver un problema que la plataforma no cubre.
- El medio de contacto aparece en todas las páginas.
- Se indica en cuánto tiempo responde el equipo (P13).

### HU-03. Resolver dudas comunes
**Deseable** · Como visitante, quiero encontrar respuestas a preguntas frecuentes, para reservar sin tener que escribirle a nadie.
- Hay respuestas sobre pagos, cancelaciones, grupos y modalidad.
- Se pueden consultar sin tener cuenta.
- *Mientras tanto:* el equipo responde por el medio de contacto.

### HU-04. Conocer las condiciones
**Esencial** · Como visitante, quiero leer los términos y la política de privacidad, para saber qué acepto y qué se hace con mis datos.
- Ambos documentos se pueden abrir sin tener cuenta.
- Explican qué datos se guardan, para qué, por cuánto tiempo (P9) y cómo pedir su eliminación.
- Incluyen la [política](#política-de-cancelación), ausencias y devoluciones.

---

## Épica 2. Cuenta y acceso

### HU-05. Entrar con Google
**Importante** · Como usuario, quiero entrar con mi cuenta de Google, para no crear otra contraseña.
- La primera vez se crea la cuenta y completo mis datos (HU-07); después se entra a la misma.
- Si mi correo ya tiene cuenta con contraseña, entro a esa misma y me sirven las dos formas.
- Se acepta cualquier cuenta de Google, sin exigir correo del TEC.
- Si se cancela o falla el ingreso, se muestra un mensaje y se puede reintentar.
- *Mientras tanto:* se entra con contraseña (HU-67).

### HU-06. Recuperar mi contraseña
**Esencial** · Como usuario, quiero recibir un enlace en mi correo para crear una contraseña nueva, para volver a entrar si la olvidé.
- El enlace sirve una sola vez y el correo indica cuándo vence.
- La contraseña nueva cumple las mismas reglas que al registrarse (HU-07).
- Si no llega o venció, puedo pedir otro y se me sugiere revisar el correo no deseado.
- Al guardar la contraseña nueva entro a mi cuenta, y se cierran las sesiones abiertas en otros dispositivos.
- Si entraba con Google, también puedo crear una contraseña para la misma cuenta.
- La respuesta es la misma tenga o no cuenta ese correo.

### HU-07. Completar mis datos y aceptar las condiciones
**Esencial** · Como usuario nuevo, quiero completar solo los datos necesarios, para empezar sin llenar formularios largos.
- Primero completo el registro: nombre, apellidos, fecha de nacimiento, correo, nombre de usuario y contraseña. Se explica para qué se usan.
- Al final confirmo mi correo con un enlace y mi contraseña. Hasta entonces la cuenta no se crea, y puedo pedir que me lo envíen otra vez.
- Si el correo ya tiene cuenta, la pantalla no lo dice: se avisa a su dueño por correo.
- Solo puedo registrarme si ya cumplí 18 años, también si entro con Google.
- La contraseña lleva de 10 a 128 caracteres, con al menos 2 números y un símbolo. Se rechaza si es fácil de adivinar: basada en mis datos, en palabras comunes o en series como 12345.
- A quien entra con Google no se le pide contraseña ni confirmar el correo. Hasta completar sus datos no puede usar las páginas privadas.
- El nombre de usuario no se puede repetir. Si está ocupado, se me avisa sin perder lo que escribí.
- Puedo escribir el código de invitación de otra persona (HU-68).
- Mi cuenta se crea como usuario normal; el rol no se muestra ni se puede elegir.
- No se puede continuar sin aceptar los términos y la política de privacidad.
- Al terminar, vuelvo a lo que estaba haciendo, por ejemplo una reserva.

### HU-08. Editar mis datos
**Importante** · Como usuario, quiero corregir mi nombre o apellidos, para que el tutor y el equipo me identifiquen bien.
- Puedo cambiar nombre y apellidos.
- Se me confirma que el cambio se guardó.
- *Mientras tanto:* se pide el cambio por el medio de contacto.

### HU-09. Salir de mi cuenta
**Esencial** · Como usuario, quiero salir de mi cuenta, para que nadie la use en un equipo compartido.
- La opción está disponible desde cualquier página.
- Al salir, el botón "atrás" del navegador no muestra información privada.

### HU-10. Proteger mi cuenta con verificación en dos pasos
**Deseable** · Como estudiante o tutor, quiero agregar un segundo paso al entrar, para proteger mi cuenta aunque alguien acceda a mi correo.
- Es opcional y se activa escribiendo un código válido de una aplicación de códigos.
- Al activarla recibo códigos de recuperación.
- Puedo desactivarla escribiendo un código válido.
- *Mientras tanto:* quien entra con Google puede activar la verificación en dos pasos de Google. Para administradores es obligatoria desde el lanzamiento (HU-47).

### HU-11. Recuperar mi acceso si pierdo el teléfono
**Deseable** · Como usuario con verificación en dos pasos, quiero entrar con un código de recuperación, para no perder mi cuenta ni mis reservas.
- Cada código sirve una sola vez.
- Si no me quedan códigos, se indica cómo contactar al equipo, que verifica mi identidad antes de devolverme el acceso.

### HU-12. Eliminar mi cuenta
**Deseable** · Como usuario, quiero eliminar mi cuenta, para que dejen de guardar mis datos.
- Se me informa qué se borra y qué se conserva por obligación (P9), y se pide confirmación.
- No puedo eliminarla si tengo próximas sesiones, pagos o devoluciones pendientes.
- *Mientras tanto:* se solicita por el medio de contacto y el equipo la elimina.

### HU-67. Entrar con contraseña
**Esencial** · Como usuario, quiero entrar con mi contraseña, para no esperar un correo cada vez.
- Puedo usar mi correo o mi nombre de usuario.
- Si algo no coincide, el mensaje es el mismo y no indica cuál dato falló ni si la cuenta existe.
- Tras varios intentos seguidos, debo esperar antes de probar de nuevo.
- Si la olvidé, puedo crear otra desde mi correo (HU-06).

---

## Épica 3. Encontrar tutor

### HU-13. Buscar por curso y fecha
**Esencial** · Como estudiante con un examen cerca, quiero buscar tutores por curso y fecha, para encontrar ayuda a tiempo.
- Solo aparecen tutores aprobados con horarios disponibles.
- Cada resultado muestra nombre, nota en el curso, calificación, modalidad y próximo horario.
- Si no hay resultados, se indica y se ofrece el medio de contacto.

### HU-14. Ver fechas cercanas
**Importante** · Como estudiante, quiero ver otras fechas cuando no hay tutores en la mía, para no quedarme sin opciones.
- Se muestran las fechas disponibles más próximas para ese curso, antes y después de la buscada.
- Puedo reservar directamente desde esas fechas.
- *Mientras tanto:* el estudiante escribe al equipo, que busca una opción.

### HU-15. Pedir aviso de nuevos horarios
**Deseable** · Como estudiante, quiero que me avisen cuando se publique un horario del curso, para reservar antes de mi examen.
- Recibo un correo cuando se publica un horario de ese curso.
- Puedo cancelar el aviso.

### HU-16. Ver el perfil de un tutor
**Esencial** · Como estudiante, quiero ver el perfil de un tutor, para saber si puedo confiar en él.
- Muestra presentación, cursos, nota verificada, modalidad y reseñas.
- Si no tiene reseñas, dice "Tutor nuevo" en lugar de la calificación.
- Muestra sus horarios disponibles y puedo reservar desde ahí.

---

## Épica 4. Reservar

### HU-17. Reservar una sesión individual
**Esencial** · Como estudiante, quiero reservar un horario con un tutor, para asegurar mi repaso.
- Antes de confirmar veo curso, tutor, fecha, hora, duración, modalidad, lugar y precio total, incluido el costo del espacio si lo hay (P12).
- Dos personas no pueden reservar el mismo horario.
- No se puede reservar con menos de 12 horas de anticipación.
- Un tutor no puede reservar sus propias sesiones.

### HU-18. Tener un plazo claro para pagar
**Esencial** · Como estudiante, quiero saber hasta cuándo se aparta mi horario, para pagar a tiempo y no perderlo.
- La fecha y hora límite se ven en la reserva (P2).
- Si no envío el comprobante a tiempo, el horario se libera y se me avisa.
- Si ya lo envié, el horario sigue apartado hasta que lo revisen.

### HU-19. Indicar los temas a repasar
**Importante** · Como estudiante, quiero indicar los temas que se me dificultan, para aprovechar la sesión.
- Puedo escribirlos al reservar.
- El tutor los ve en el detalle de la sesión.
- *Mientras tanto:* el tutor los pregunta antes de la sesión.

### HU-20. Ver mis sesiones
**Esencial** · Como estudiante, quiero ver mis sesiones y su estado, para saber qué sigue.
- Las próximas se muestran separadas de las pasadas.
- Cada una muestra su estado: pendiente de pago, pago en revisión, pago rechazado, esperando al grupo, confirmada, realizada, vencida o cancelada.
- Si me corresponde una devolución, veo el monto y si está pendiente o realizada.
- Si debo hacer algo, se indica qué y hasta cuándo.

---

## Épica 5. Reservar en grupo

### HU-21. Crear un grupo
**Esencial** · Como estudiante, quiero reservar en grupo, para dividir el costo con mis compañeros.
- Veo el precio por persona, incluido el costo del espacio si lo hay (P12), y que el grupo es de 4 personas.
- El horario queda apartado para el grupo hasta una fecha y hora visibles (P2).

### HU-22. Invitar compañeros
**Esencial** · Como organizador, quiero compartir un enlace de invitación, para que mis amigos se unan sin que yo coordine uno por uno.
- El enlace se puede copiar y compartir por WhatsApp.
- Deja de aceptar personas cuando el grupo se llena o vence.

### HU-23. Unirme a un grupo
**Esencial** · Como invitado, quiero ver los detalles antes de unirme, para decidir si me conviene.
- Veo curso, tutor, fecha, lugar, precio y cupos sin tener cuenta.
- Para unirme debo entrar a mi cuenta, y luego vuelvo a la invitación.
- Si dos personas quieren el último cupo, solo una lo obtiene y a la otra se le avisa antes de pagar.
- Si el grupo está lleno o venció, se indica cuál es el caso y se ofrece crear otro.

### HU-24. Seguir el avance del grupo
**Esencial** · Como integrante, quiero ver cuántas personas han pagado, para saber si la sesión se hará.
- Veo cuántas se unieron, cuántas tienen el pago aprobado, cuántas faltan para llegar a 4 y la fecha límite.
- No se muestran los comprobantes ni los correos de los demás.
- Quien no paga a tiempo pierde su cupo, que vuelve a abrirse mientras el grupo siga vigente.

### HU-25. Saber qué pasa si el grupo no se completa
**Esencial** · Como integrante, quiero saber qué pasará con mi sesión y mi dinero si falta gente, para no quedar en el aire.
- La sesión se confirma con 4 pagos aprobados de ₡3.000. Esta regla y las siguientes se muestran antes de pagar.
- Si al vencer el plazo solo hay 3, se nos ofrece continuar por ₡4.000 cada uno. Se confirma solo si los 3 aceptamos y pagamos los ₡1.000 de diferencia a tiempo (P1).
- Si alguno no acepta, o hay menos de 3 pagos, la sesión se cancela y se devuelve todo el dinero a quienes pagaron.
- Si alguien se retira antes de que la sesión se confirme, aunque sea el organizador, su cupo vuelve a abrirse mientras el grupo siga vigente.
- Si alguien se retira a tiempo de una sesión ya confirmada y quedamos 3, la sesión sigue sin cobrarnos más. Si quedamos menos de 3, se cancela y se devuelve todo.
- Si hay un comprobante sin revisar al vencer el plazo, se espera su revisión antes de decidir.
- Se avisa a todos los integrantes de cada cambio.

---

## Épica 6. Pagar

### HU-26. Saber cómo pagar
**Esencial** · Como estudiante, quiero instrucciones para pagar por SINPE Móvil, para no equivocarme.
- Se muestran número, nombre del destinatario, monto exacto, detalle que debo escribir y fecha límite.
- El número y el monto se pueden copiar.

### HU-27. Enviar mi comprobante
**Esencial** · Como estudiante, quiero enviar mi comprobante, para que confirmen mi pago.
- Puedo subir una imagen o PDF y verlo antes de enviarlo.
- Indico el número de comprobante que muestra mi banco.
- Se confirma la recepción y se indica el plazo máximo de revisión (P7).
- Solo yo y los administradores podemos verlo.

### HU-28. Conocer el resultado de mi pago
**Esencial** · Como estudiante, quiero saber si mi pago fue aprobado o rechazado, para actuar a tiempo.
- El resultado se ve en la sesión y llega por correo.
- Si se rechaza, veo el motivo y hasta cuándo puedo enviar otro comprobante.

### HU-29. Indicar dónde recibo mi dinero
**Importante** · Como tutor, o como estudiante con una devolución, quiero indicar mi número SINPE y el titular, para recibir el dinero en el lugar correcto.
- Al tutor se le pide al registrar sus datos, y al estudiante solo si tiene una devolución.
- Solo lo vemos los administradores y yo.
- Si cambia, se me avisa por correo.
- *Mientras tanto:* el equipo lo solicita directamente a la persona.

### HU-68. Invitar amigos
**Importante** · Como usuario, quiero compartir mi código de invitación, para que un amigo y yo recibamos un descuento.
- Tengo un código único de 6 dígitos, que sirve para 2 personas en total.
- Solo lo puede usar una persona nueva, al registrarse, y no puedo usar el mío.
- La persona nueva recibe un descuento para su primera reserva. Yo recibo el mío cuando complete su primera sesión pagada.
- Si el código no existe o ya se agotó, el mensaje es el mismo y no dice de quién es.
- *Mientras tanto:* no se ofrecen descuentos por invitación.

### HU-69. Usar un descuento
**Importante** · Como estudiante, quiero usar mis descuentos al reservar, para pagar menos.
- Veo cada descuento con su motivo, monto y vencimiento.
- Uso uno por reserva, y veo el monto final antes de confirmar.
- Si se me devuelve todo el dinero, recibo lo que pagué y recupero el descuento.
- *Mientras tanto:* un administrador anota el descuento y ajusta el monto por pagar.

---

## Épica 7. Antes y después de la sesión

### HU-30. Recibir la confirmación
**Esencial** · Como estudiante o tutor, quiero recibir una confirmación con todos los detalles, para organizarme.
- Incluye fecha, hora, modalidad, lugar o enlace, y con quién será.
- Indica cómo avisar de un atraso o pedir ayuda ese día (P8).
- La misma información está en la plataforma aunque el correo no llegue.

### HU-31. Recibir recordatorios
**Importante** · Como estudiante o tutor, quiero un recordatorio antes de la sesión, para no olvidarla.
- Llega con la anticipación definida (P5) e incluye lugar o enlace.
- No se envía si la sesión fue cancelada.
- *Mientras tanto:* el equipo escribe a los participantes.

### HU-32. Cancelar mi reserva
**Importante** · Como estudiante, quiero cancelar una reserva, para liberar el espacio si no puedo ir.
- Antes de confirmar veo cuánto se me devolverá según la [política](#política-de-cancelación), y si contará como falta.
- Se avisa al tutor. Si era individual, el horario se libera; si era de grupo, se libera solo mi cupo.
- *Mientras tanto:* se pide por el medio de contacto y un administrador la cancela (HU-53).

### HU-33. Saber que mi sesión fue cancelada
**Esencial** · Como estudiante, quiero enterarme si mi sesión se cancela y qué opciones tengo, para no llegar al examen sin ayuda.
- El aviso llega por correo y aparece en la plataforma en cuanto se registra la cancelación.
- Indica el motivo, la devolución que me corresponde según la [política](#política-de-cancelación), su fecha límite y cómo pedir otra opción.

### HU-34. Aceptar otro tutor u otra fecha
**Deseable** · Como estudiante con una sesión cancelada, quiero aceptar una alternativa, para no perder mi repaso.
- Un administrador me propone otro tutor u otra fecha, y el cambio se hace solo si lo acepto.
- Mi pago se mantiene para la nueva sesión.
- Si no la acepto, conservo mi derecho a la devolución.
- *Mientras tanto:* el equipo ofrece las opciones por WhatsApp.

### HU-35. Reportar un problema
**Importante** · Como estudiante o tutor, quiero reportar un problema con una sesión, para que alguien lo resuelva de forma justa.
- Puedo indicar que la sesión no se dio, ausencia, atraso, asistencia mal registrada, mala conducta u otro motivo.
- Puedo hacerlo hasta 3 días naturales después de la sesión, y el plazo es visible.
- Si falta el tutor, lo reporta el estudiante y lo confirma un administrador.
- Se confirma la recepción y se me avisa cuando se resuelve.
- *Mientras tanto:* se reporta por el medio de contacto.

### HU-36. Calificar la sesión
**Esencial** · Como estudiante, quiero calificar y comentar la sesión, para ayudar a otros a elegir.
- Solo puede calificar quien asistió, una vez por sesión.
- La calificación es de 1 a 5 y el comentario es opcional.
- Antes de enviarla se indica que será pública.

### HU-37. Recibir el material de la sesión
**Importante** · Como estudiante, quiero acceder al resumen o los ejercicios que compartió el tutor, para seguir practicando.
- El tutor puede agregar uno o varios enlaces a la sesión.
- Solo lo ven el tutor, quienes asistieron y los administradores.
- *Mientras tanto:* el tutor lo envía por WhatsApp.

---

## Épica 8. Ser tutor

### HU-38. Postularme como tutor
**Importante** · Como estudiante con buen dominio de un curso, quiero postularme, para generar ingresos.
- Veo los requisitos antes de empezar (P4).
- Indico cursos, nota obtenida, prueba de la nota, una presentación y un teléfono para que el equipo me contacte.
- La prueba de la nota solo la ven los administradores.
- *Mientras tanto:* el equipo recluta a los primeros tutores directamente.

### HU-39. Conocer el estado de mi postulación
**Deseable** · Como postulante, quiero saber si me aprobaron, para prepararme o corregir.
- Veo si está en revisión, aprobada o rechazada, y me llega por correo.
- Si se rechaza, se explica el motivo.
- *Mientras tanto:* el equipo comunica el resultado directamente.

### HU-40. Mantener mi perfil
**Importante** · Como tutor, quiero editar mi presentación, foto y modalidad, para que los estudiantes me conozcan.
- Los cambios se ven en mi perfil público.
- No puedo cambiar la nota verificada; para eso se requiere una nueva revisión.
- *Mientras tanto:* el equipo hace los cambios que pida el tutor.

### HU-41. Publicar mis horarios
**Esencial** · Como tutor, quiero publicar cuándo estoy disponible, para recibir solo reservas que puedo atender.
- Indico fecha, hora, modalidad, lugar aprobado y si acepto grupo.
- No puedo publicar horarios que choquen entre sí ni en un lugar ya ocupado a esa hora.
- Puedo quitar un horario que no tenga reservas.

### HU-42. Ver las sesiones que doy
**Esencial** · Como tutor, quiero ver mis próximas sesiones, para prepararme.
- Veo fecha, lugar o enlace, cantidad de estudiantes y temas solicitados.
- Las próximas se muestran separadas de las pasadas.

### HU-43. Compartir el enlace de una sesión virtual
**Esencial** · Como tutor, quiero agregar el enlace de la llamada, para que los estudiantes puedan conectarse.
- Solo lo ven los estudiantes con reserva confirmada y los administradores.
- Si lo cambio, se avisa a los estudiantes.
- Si falta el enlace cuando se acerca la sesión (P5), se nos avisa a los administradores y a mí.

### HU-44. Avisar que no puedo dar una sesión
**Importante** · Como tutor, quiero avisar que no puedo dar una sesión, para que los estudiantes busquen otra opción a tiempo.
- Indico el motivo y veo las consecuencias según la [política](#política-de-cancelación).
- Se avisa a los administradores y se cancela la sesión para los estudiantes (HU-33).
- *Mientras tanto:* el tutor avisa al equipo y un administrador la cancela (HU-53).

### HU-45. Registrar la asistencia
**Esencial** · Como tutor, quiero marcar la sesión como realizada y quién asistió, para recibir mi pago.
- Solo puedo marcarla como realizada después de la hora de finalización.
- Si nadie llega, puedo reportar la ausencia desde el minuto 30.
- Marco a cada estudiante como presente o ausente.
- Si no la registro, recibo un aviso; si sigue pendiente, pasa a los administradores.

### HU-46. Ver mis pagos
**Deseable** · Como tutor, quiero ver cuánto me corresponde, para tener claros mis ingresos.
- Cada sesión muestra el monto, la comisión (P6) y lo que recibiré.
- Lo pendiente se muestra separado de lo pagado.
- *Mientras tanto:* el equipo envía un resumen con cada pago.

---

## Épica 9. Administrar el servicio

### HU-47. Entrar a la administración de forma segura
**Esencial** · Como administrador, quiero que solo el equipo autorizado entre a la sección de administración, para proteger pagos y datos.
- Una cuenta de estudiante o tutor no puede abrirla.
- La verificación en dos pasos es obligatoria y no se puede desactivar.
- Si pierdo el segundo paso, puedo recuperar el acceso con un código guardado o con ayuda del otro administrador.

### HU-48. Ver lo pendiente
**Importante** · Como administrador, quiero ver en un solo lugar lo que requiere atención, para que nada se quede sin responder.
- Se muestran pagos por revisar, postulaciones, devoluciones, reportes y asistencias sin registrar.
- Los pagos se ordenan por la sesión más cercana.
- *Mientras tanto:* se revisa cada lista por separado.

### HU-49. Aprobar tutores
**Esencial** · Como administrador, quiero aprobar tutores después de revisar su nota, para que los estudiantes puedan confiar.
- Puedo registrar los datos y la nota de un tutor reclutado por el equipo.
- Lo apruebo por curso, y solo si cumple la nota mínima (P4).
- Mientras no esté aprobado, no aparece en las búsquedas.

### HU-50. Suspender una cuenta
**Deseable** · Como administrador, quiero suspender a un tutor o estudiante, para proteger a los demás ante un problema.
- Con 3 faltas se avisa a los administradores, que deciden si suspenden la cuenta. No se suspende sola.
- La cuenta suspendida no puede reservar ni publicar horarios, y se le informa el motivo.
- Se listan sus próximas sesiones para decidir qué hacer con ellas.
- *Mientras tanto:* se retira la aprobación del tutor o se cancelan las reservas del estudiante.

### HU-51. Revisar pagos
**Esencial** · Como administrador, quiero comparar cada comprobante con su reserva, para aprobar solo pagos correctos.
- Veo comprobante, monto esperado, estudiante y sesión en la misma pantalla.
- Puedo aprobar, o rechazar indicando el motivo.
- Queda registrado quién lo revisó y cuándo.

### HU-52. Resolver un pago que no coincide
**Importante** · Como administrador, quiero registrar pagos incompletos, de más o tardíos, para que nadie pierda dinero que sí envió.
- Registro el monto recibido y veo la diferencia con el esperado.
- Puedo pedir lo que falta, devolver lo que sobra o devolver todo.
- Se avisa al estudiante lo decidido.
- *Mientras tanto:* se acuerda con el estudiante por WhatsApp y se anota.

### HU-53. Cancelar una reserva o sesión
**Esencial** · Como administrador, quiero cancelar una reserva o una sesión completa, para resolver cuando alguien no puede asistir.
- Indico el motivo, y la devolución se calcula según la [política](#política-de-cancelación).
- Se avisa a todos los afectados.
- El horario o cupo se libera si todavía se puede usar.

### HU-54. Cambiar el lugar de una sesión
**Importante** · Como administrador, quiero cambiar el lugar de una sesión confirmada, para que se realice aunque el original no esté disponible.
- Solo puedo elegir otro lugar aprobado y libre, o pasarla a virtual.
- Se avisa al tutor y a los estudiantes, y el cambio se destaca en la sesión.
- Quien no pueda aceptarlo puede cancelar y recibir su devolución.
- *Mientras tanto:* el equipo avisa a cada participante.

### HU-55. Gestionar devoluciones
**Importante** · Como administrador, quiero registrar las devoluciones, para que ningún estudiante pierda su dinero.
- Se listan las pendientes con estudiante, monto, motivo y fecha límite, primero las que vencen antes.
- El plazo es de 3 días naturales desde la cancelación, o desde que la persona indica su SINPE si aún no lo había dado.
- Al marcarla como realizada se avisa al estudiante, y queda registrado quién la hizo, cuándo y su referencia.
- *Mientras tanto:* se llevan en una hoja de cálculo. La obligación de devolver existe desde el primer día.

### HU-56. Pagar a los tutores
**Importante** · Como administrador, quiero saber cuánto pagar a cada tutor, para cumplirles a tiempo.
- El monto incluye las sesiones realizadas y lo que corresponde al tutor por ausencias o cancelaciones tardías de estudiantes. Ya tiene restada la comisión (P6).
- Una sesión se puede pagar cuando pasan los 3 días naturales para reclamar y no tiene reportes abiertos.
- Los descuentos de los estudiantes no reducen lo que recibe el tutor.
- Al marcar el pago como realizado queda registrado quién lo hizo, cuándo y su referencia.
- *Mientras tanto:* se calcula en una hoja de cálculo.

### HU-57. Administrar cursos y precios
**Deseable** · Como administrador, quiero actualizar los cursos y sus precios, para ajustar la oferta.
- Un cambio de precio no altera reservas ya hechas.
- Un curso desactivado deja de aparecer en la búsqueda, pero sus sesiones reservadas se mantienen.
- *Mientras tanto:* el equipo carga los dos cursos y precios iniciales.

### HU-58. Administrar lugares aprobados
**Deseable** · Como administrador, quiero definir los lugares aprobados, para que las sesiones presenciales sean seguras y tengan espacio.
- Cada lugar indica cuántas personas caben, y no se acepta un grupo mayor.
- Si se desactiva un lugar, se listan las sesiones que lo tenían asignado.
- *Mientras tanto:* el equipo carga los lugares iniciales.

### HU-59. Atender reportes
**Importante** · Como administrador, quiero atender los reportes, para resolver conflictos de forma justa.
- Veo el reporte junto a los datos de la sesión.
- Puedo corregir la asistencia y registrar la solución, y se avisa a los involucrados.
- *Mientras tanto:* se atienden por el medio de contacto y se anota la solución.

### HU-60. Moderar reseñas
**Deseable** · Como administrador, quiero ocultar reseñas ofensivas, para mantener un espacio respetuoso.
- Se registra el motivo y quién la ocultó.
- Una reseña negativa no se oculta solo por ser negativa.

### HU-61. Registrar una reserva hecha por WhatsApp
**Importante** · Como administrador, quiero registrar reservas recibidas por fuera, para que nadie quede sin su sesión ni se duplique un horario.
- Indico estudiante, tutor, horario, lugar y estado del pago.
- No puedo registrarla en un horario ya ocupado.
- Aparece en las sesiones del estudiante y del tutor, y se envía la confirmación habitual.
- *Mientras tanto:* se llevan en una hoja de cálculo.

### HU-62. Medir el piloto
**Deseable** · Como administrador, quiero ver los indicadores del piloto, para decidir si seguimos o ajustamos.
- Se ven los cuatro indicadores del MVP junto a su meta: sesiones grupales pagadas, porcentaje de grupos que se completan, satisfacción promedio y porcentaje de estudiantes que vuelven a reservar.
- Se pueden ver por rango de fechas.
- *Mientras tanto:* se calculan en una hoja de cálculo. Medir es obligatorio; la pantalla no.

---

## Épica 10. Una experiencia confiable

HU-63, HU-64 y HU-65 se revisan en **cada pantalla** que se construya, no una sola vez.

### HU-63. Usarla desde el celular
**Esencial** · Como estudiante, quiero hacer todo desde mi celular, para reservar donde esté.
- Las pantallas de estudiante y tutor se usan en un celular pequeño (360 píxeles de ancho) sin desplazarse hacia los lados.
- Puedo tomar o elegir la foto del comprobante desde el teléfono.

### HU-64. Usarla sin barreras
**Importante** · Como persona con una limitación visual o motriz, quiero poder usar la plataforma, para tener las mismas oportunidades.
- Se puede buscar, reservar y pagar usando solo el teclado.
- Los textos cumplen el contraste mínimo de la norma WCAG nivel AA, y las imágenes que dan información tienen descripción.
- *Mientras tanto:* el equipo ayuda a reservar por el medio de contacto.

### HU-65. Entender qué pasó cuando algo falla
**Esencial** · Como usuario, quiero que se me explique cuando algo falla, para saber qué hacer.
- El mensaje dice qué pasó y cuál es el siguiente paso, sin códigos técnicos.
- No se pierde lo que ya había escrito en el formulario.

### HU-66. Saber qué hacer durante una caída
**Importante** · Como estudiante con un examen cerca, quiero otra forma de reservar si la plataforma falla, para no quedarme sin tutoría.
- Se muestra un aviso con el contacto de WhatsApp.
- El aviso indica qué datos enviar: nombre, correo, curso, fecha y modalidad.
- *Mientras tanto:* el equipo avisa en sus redes.

---

## Orden de construcción

| Etapa | Historias | Resultado |
|---|---|---|
| 1. Base y acceso | HU-06, HU-07, HU-67, HU-09, HU-47, HU-63, HU-65 | Se puede entrar de forma segura |
| 2. Oferta | HU-49, HU-41, HU-13, HU-16 | Hay tutores visibles con horarios |
| 3. Primera reserva pagada | HU-17, HU-18, HU-26, HU-27, HU-51, HU-28, HU-20, HU-30, HU-42, HU-43 | Una reserva individual funciona de principio a fin. **Probarla con personas reales** |
| 4. Grupos | HU-21, HU-22, HU-23, HU-24, HU-25 | Funciona la propuesta de valor principal |
| 5. Cambios y cierre | HU-53, HU-33, HU-45, HU-36 | Se puede cancelar, cerrar y calificar una sesión |
| 6. Listo para lanzar | HU-01, HU-02, HU-04 | **Lanzamiento del piloto** |
| 7. Importantes, en este orden | HU-05, HU-19, HU-37, HU-14, HU-31, HU-32, HU-44, HU-55, HU-52, HU-56, HU-29, HU-48, HU-35, HU-59, HU-61, HU-66, HU-54, HU-38, HU-40, HU-03, HU-08, HU-64, HU-69, HU-68 | Menos trabajo manual |
| 8. Deseables | HU-10, HU-11, HU-12, HU-15, HU-34, HU-39, HU-46, HU-50, HU-57, HU-58, HU-60, HU-62 | Solo si el piloto demuestra que hacen falta |

**Cómo trabajarla entre dos:** acuerden primero qué información muestra y qué acciones permite cada historia. Con eso pueden avanzar en paralelo y unirla al final. No conviene empezar otra etapa con historias a medias.

---

## Política de cancelación

| Situación | Sesión individual | Sesión grupal |
|---|---|---|
| El estudiante cancela 8 horas antes o más | Devolución total | Devolución total |
| Cancela con menos de 8 horas y hasta 1 hora antes | Devolución de la mitad | Sin devolución |
| Cancela con menos de 1 hora, o no se presenta | Sin devolución | Sin devolución |
| Falta el tutor | Devolución total y un descuento para otra ocasión | Lo mismo para cada persona que pagó |

En grupo no hay devolución parcial porque la sesión se da igual para los demás, y el tutor la prepara completa.

**Atrasos**

| Quién | Tolerancia | Después |
|---|---|---|
| Tutor | 10 minutos | Cuenta como ausente. Si llega antes, repone esos minutos al final |
| Estudiante, sesión individual | 30 minutos | El tutor puede irse, reporta la ausencia y recibe su pago |
| Estudiantes, sesión grupal | 30 minutos, solo si no llega nadie | Igual que en la individual. Si llega al menos uno, la sesión se da |

El atraso del estudiante cuenta como tiempo de su sesión: si era de 2 a 4 y llega a las 2:25, termina a las 4.

**Faltas:** toda cancelación queda registrada, pero solo es falta cancelar con menos de 8 horas o no presentarse. Se aplica a estudiantes y a tutores.

**Dinero**
- Las devoluciones se entregan en 3 días naturales.
- Lo que no se devuelve al estudiante es para el tutor, menos la comisión.
- Los reclamos se aceptan hasta 3 días naturales después de la sesión.

---

## Decisiones pendientes

**Bloquean el inicio de las etapas 3 y 4:** P1, P2 y P7. La P3 ya se resolvió en la [política de cancelación](#política-de-cancelación), y la P10, en la HU-07: hay que tener 18 años cumplidos.

| # | Decisión | Afecta a |
|---|---|---|
| P1 | Cuánto tiempo tienen las 3 personas para aceptar y pagar la diferencia | HU-25 |
| P2 | Cuánto se aparta un horario: mientras paga una persona y mientras se completa un grupo | HU-18, HU-21 |
| P4 | Nota mínima y prueba aceptada para ser tutor | HU-38, HU-49 |
| P5 | Anticipación del recordatorio y del aviso por enlace faltante | HU-31, HU-43 |
| P6 | Porcentaje de comisión, fecha de pago a tutores (nunca antes de los 3 días para reclamar) y monto y vigencia de los descuentos. Propuesta inicial: ₡1.000 por 60 días | HU-46, HU-56, HU-68, HU-69 |
| P7 | Plazo máximo para revisar pagos | HU-27 |
| P8 | Cómo se contactan tutor y estudiante el día de la sesión, y si se comparten teléfonos | HU-30 |
| P9 | Cuánto tiempo se guardan comprobantes, pruebas de nota y datos personales | HU-04, HU-12 |
| P11 | Obligaciones tributarias: quién emite comprobante y por qué monto. Requiere asesoría | Pagos y comisión |
| P12 | Quién paga el espacio y qué pasa con ese costo si se cancela | HU-17, HU-21 |
| P13 | Quién atiende el contacto y en cuánto tiempo, sobre todo en semanas de exámenes | HU-02 |

## Fuera de este documento

Chat interno, pago con tarjeta, app nativa, seguimiento del progreso, planes semanales, funciones con IA, más cursos y más sedes, según el [MVP](MVP.md). Tampoco se incluye el acceso a grabaciones de sesiones virtuales: es una idea por validar después del piloto.
