# Arquitectura del MVP: decisiones

Este documento resume qué herramientas usa la plataforma, por qué se eligieron, cuánto cuestan y cuándo conviene cambiarlas. Complementa a [MVP.md](MVP.md).

Fecha de las decisiones: diciembre de 2026. Precios en dólares, con tipo de cambio aproximado de ₡445. Los precios de los proveedores pueden cambiar: verifícalos antes de contratar.

## 1. Principios

1. **Costos variables primero.** La demanda se concentra en semanas de exámenes; no se pagan costos fijos hasta que el uso los justifique.
2. **Portabilidad.** La base de datos y los usuarios deben poder migrarse sin rehacer la app.
3. **Simplicidad.** Pocas piezas y servicios administrados; nada de servidores propios.
4. **Ningún dato se pierde.** Una falla puede detener el servicio, pero no borrar reservas ni pagos.
5. **Independencia del TEC.** El servicio no exige correo institucional ni sugiere un vínculo con la institución.

## 2. Herramientas

| Función | Herramienta | Costo mensual | Complejidad | Escalabilidad |
|---|---|---|---|---|
| Frontend y backend | Cloudflare Workers, plan gratuito | $0 | Baja | 100.000 solicitudes al día; el plan de $5 sube a 10 millones al mes |
| Base de datos | Neon Launch (PostgreSQL) | ~$1–10, según actividad | Baja | Crece con el uso; migrable a otro PostgreSQL |
| Inicio de sesión | Better Auth en la app, con contraseña o Google | $0 | Media | Sin límite de usuarios; los datos son propios |
| Comprobantes de pago | Cloudflare R2 | $0 (10 GB gratis) | Baja | $0,015 por GB adicional |
| Correos de la app | Resend, plan gratuito | $0 | Baja | 3.000 al mes y 100 al día; Pro a $20 para 50.000 |
| Dominio y DNS | Cloudflare Registrar | ~$0,90 | Muy baja | No aplica |
| Correo de contacto | Reenvío de correo de Cloudflare | $0 | Muy baja | Correos entrantes ilimitados |
| HTTPS y protección DDoS | Cloudflare | $0 | Ninguna | Sin límite de tráfico |
| Protección anti-bots | Cloudflare Turnstile | $0 | Baja | Suficiente para el MVP |
| Tareas programadas | Cloudflare Cron Triggers | $0 | Baja | 5 en el plan gratuito y 250 en el pagado |
| Respaldo semanal | GitHub Actions, exportando Neon a R2 | $0 (revisar minutos gratis si el repositorio es privado) | Media | Suficiente a esta escala |
| Panel de administración | Cloudflare Zero Trust Access | $0 | Baja | Hasta 50 administradores |
| Analítica | Cloudflare Web Analytics | $0 | Muy baja | Sin límite de tráfico |
| Monitor de disponibilidad | UptimeRobot, plan gratuito (alternativa: Better Stack) | $0 | Muy baja | 50 monitores, revisión cada 5 minutos |
| Monitor de tareas programadas | Healthchecks.io, plan gratuito | $0 | Baja | 20 tareas |
| Registro de errores | Sentry, plan Developer | $0 | Baja | 5.000 errores al mes |
| Pagos | SINPE Móvil con comprobante y confirmación manual | $0 | Baja | Primer cuello de botella operativo |

## 3. Decisiones

### D1. Frontend y backend en Cloudflare Workers
- **Decisión:** una sola aplicación en Workers sirve las páginas y la API.
- **Por qué:** es la opción que Cloudflare recomienda para proyectos nuevos, el plan gratuito permite uso comercial y las páginas no consumen cómputo.
- **Descartado:** el plan gratuito de Vercel no permite uso comercial, y Vercel Pro cuesta $20 fijos al mes. Un servidor propio requiere mantenimiento y respaldos manuales.

### D2. Base de datos en Neon
- **Decisión:** PostgreSQL en Neon Launch, ubicado en una región de Estados Unidos.
- **Por qué:** cobra por uso y se apaga tras 5 minutos sin actividad, lo que se ajusta a la demanda por temporadas. PostgreSQL es estándar y permite migrar.
- **Costo de la decisión:** tras un rato sin uso, la primera consulta tarda unos cientos de milisegundos adicionales.
- **Descartado:**
  - **Supabase Pro:** $25 fijos al mes, aunque incluye autenticación y archivos.
  - **AWS Amplify Pro:** $20 fijos al mes, y el producto se relanzó en noviembre de 2026.
  - **Cloudflare D1:** $0 y un solo proveedor, pero usa SQLite, tiene un máximo de 10 GB y complica migrar a PostgreSQL.

### D3. Inicio de sesión con correo y contraseña
- **Decisión:** Better Auth dentro de la app. La persona se registra primero y su cuenta se crea al confirmar el correo. Después entra con contraseña y, si la olvida, crea otra desde un enlace al correo. También se puede entrar con Google: la cuenta se crea al volver de Google y la persona completa sus datos antes de usar las páginas privadas. Si su correo ya tiene cuenta, entra a esa misma. Se acepta cualquier correo.
- **Por qué:** entrar no depende de que llegue un correo cada vez, y los usuarios quedan en la base de datos propia. Confirmar el correo al final hace más corto el inicio. El registro responde igual si el correo ya tiene cuenta, y para confirmarlo se pide la contraseña, así nadie deja lista una cuenta con el correo de otra persona.
- **Costo de la decisión:** de las contraseñas se guarda solo el hash, y calcular uno seguro puede superar los 10 ms de procesamiento del plan gratuito de Workers. Hay que medirlo antes de publicar; si lo supera, se necesita el plan de $5 al mes.
- **Cambio:** reemplaza la decisión inicial de no usar contraseñas.
- **Roles:** usuario, que es el rol por defecto, y administrador. Ser tutor no es un rol: depende de tener cursos aprobados. Ver [MODELO_DE_DATOS.md](MODELO_DE_DATOS.md).
- **Descartado:**
  - **Cloudflare Zero Trust:** es para usuarios internos, con máximo 50 en el plan gratuito.
  - **Autenticación administrada por Neon:** ata más a Neon y no permite verificación en dos pasos ni plugins propios.
  - **Pedirle a Google la fecha de nacimiento:** es un permiso sensible que Google debe aprobar, y el dato puede faltar o venir sin año.
  - **Exigir correo del TEC:** sugeriría un vínculo con la institución que no existe.

### D4. Archivos en Cloudflare R2
- **Decisión:** los comprobantes y las exportaciones de respaldo se guardan en R2, con acceso solo desde el backend.
- **Por qué:** 10 GB gratis, descargas sin costo y compatibilidad con el estándar de Amazon S3, lo que facilita cambiar de proveedor.
- **Regla:** comprimir las imágenes y borrar los comprobantes después de un plazo definido.

### D5. Correos con Resend
- **Decisión:** confirmaciones, recordatorios, cancelaciones y enlaces para confirmar la cuenta o recuperar la contraseña.
- **Regla:** ningún dato depende de que un correo llegue. Si un envío falla, se reintenta.
- **Cambio previsto:** pasar a Resend Pro si se superan 100 correos al día.

### D6. Pagos manuales por SINPE
- **Decisión:** el estudiante sube el comprobante y un administrador confirma el pago.
- **Por qué:** no tiene costo de integración ni comisiones por transacción.
- **Regla:** un grupo se confirma con 4 pagos aprobados de ₡3.000. Si al vencer el plazo hay 3, se les ofrece continuar por ₡4.000 cada una. Si no aceptan todas, o hay menos de 3, una tarea programada cancela el grupo y se registran las devoluciones.

### D7. Tareas programadas
Se usan máximo 5 tareas, agrupadas:

| Tarea | Frecuencia |
|---|---|
| Recordatorios y cancelación de grupos incompletos | Cada hora |
| Limpieza de comprobantes antiguos | Diaria |

El respaldo no se ejecuta en Cloudflare, porque Workers no puede usar la herramienta estándar de exportación de PostgreSQL.

### D8. Respaldos en tres capas
1. **Restauración de Neon de hasta 7 días.** En los proyectos pagados nuevos viene en 1 día y hay que subirla.
2. **Copias manuales de Neon** antes de cada cambio grande.
3. **Exportación semanal** con GitHub Actions hacia R2.

Antes del lanzamiento se practica una restauración completa.

### D9. Seguridad
- HTTPS y protección DDoS de Cloudflare.
- Turnstile en el registro y las reservas.
- Panel de administración protegido con Zero Trust.
- Credenciales fuera del código, en la configuración de cada servicio.
- Comprobantes y datos personales accesibles solo para el usuario dueño y los administradores.

### D10. Continuidad ante caídas
- **Monitor de disponibilidad y registro de errores** para enterarse antes que los usuarios.
- **Volver a la versión anterior** si una actualización falla.
- **Plan B manual:** aviso en la app y reservas por WhatsApp, registradas después en el sistema.
- **Congelamiento:** no se publican cambios grandes en semana de exámenes.
- **Pruebas** en un entorno separado con una copia de la base de datos.
- **Pendiente:** pruebas automáticas del registro, del ingreso con contraseña y con Google, y de las cuentas eliminadas. Hoy solo se prueban las validaciones. Propuesta por aprobar: PGlite, una base de datos en memoria que no toca datos reales.

**Regla:** ninguna caída debe dejar a un estudiante sin su tutoría.

### D11. Monitoreo en tres capas

| Capa | Herramienta | Qué detecta |
|---|---|---|
| Disponibilidad | UptimeRobot, plan gratuito, cada 5 minutos | La app no responde |
| Tareas programadas | Healthchecks.io | Recordatorios o respaldos que dejaron de ejecutarse |
| Errores | Sentry, plan Developer | Fallas dentro de la app, aunque siga respondiendo |

- **Regla crítica:** la revisión de disponibilidad consulta una ruta que **no toca la base de datos**. Si la consultara cada 5 minutos, Neon nunca se apagaría y costaría ~$19 al mes en lugar de ~$1–10.
- La base de datos se vigila con el tráfico real y con los errores que registra Sentry.
- Cada tarea programada avisa a Healthchecks.io al terminar; si no avisa a tiempo, llega una alerta.
- Alertas por correo y, si se configura, por Telegram o Slack.

**Por verificar al crear las cuentas:**
- Si los planes gratuitos de UptimeRobot y Better Stack permiten uso comercial; las fuentes se contradicen.
- Si el plan gratuito de Sentry incluye el soporte para Cloudflare Workers.

### D12. Paradigma y framework
- **Paradigma:** monolito modular full-stack con renderizado en el servidor. Una sola aplicación y un solo despliegue; el código se separa por módulos (cuentas, tutores, reservas, pagos, administración) y por capas (rutas, lógica de negocio, acceso a datos).
- **Framework:** React Router v7 en modo framework, con TypeScript.
- **TypeScript gradual:** se empieza con una configuración flexible, que acepta código sin tipos; los tipos se usan primero en reservas, pagos y usuarios, y las reglas se endurecen a medida que el equipo aprende.
- **Por qué:** tiene adaptador oficial y estable para Cloudflare Workers; su modelo de cargar datos y procesar formularios en el servidor encaja con una app de reservas, pagos y paneles; React es muy demandado en el mercado laboral; existen ejemplos con Better Auth en Cloudflare.
- **Complementos:** Drizzle ORM con el controlador serverless de Neon para PostgreSQL estándar, y validación de datos en el servidor.
- **Interfaz:** Tailwind CSS con componentes listos de shadcn/ui (botones, formularios, tablas, diálogos), para no diseñar desde cero.
- **Criterio de simplicidad:** una herramienta por necesidad, sin librerías extra de manejo de estado ni API separada; el panel de administración se construye con las mismas tablas y formularios del resto de la app.
- **Descartado: Django con Python.** Reduciría trabajo gracias a su panel de administración y autenticación incluidos, pero el equipo prefiere TypeScript y React, y obligaría a alojar la app en Google Cloud Run.
- **Regla:** las reservas usan transacciones de base de datos. El controlador HTTP de Neon no admite transacciones interactivas, así que esas operaciones usan su conexión por WebSocket (por verificar al implementar).
- **Regla:** vigilar el tamaño de la aplicación; el plan gratuito de Workers admite hasta 3 MB comprimidos.
- **Descartado:**
  - **Next.js:** muy demandado, pero en Workers depende de adaptadores que han cambiado y suele acercarse al límite de 3 MB.
  - **SvelteKit:** más liviano, pero menos demandado laboralmente.
  - **Astro:** pertenece a Cloudflare y es excelente para sitios de contenido, pero esta app es mayormente interactiva.
  - **SPA con API separada (por ejemplo, Hono + React):** más piezas, dos despliegues y manejo de sesiones más complejo.
  - **Microservicios:** innecesarios para un equipo pequeño y un MVP.
- **Trabajo en equipo:**
  - Un solo repositorio en GitHub, con una rama por tarea.
  - Revisión de cada cambio por otra persona antes de unirlo a la rama principal.
  - Formato y revisión automática del código.
  - Cambios en la base de datos solo mediante migraciones.
  - Responsables por módulo y una copia de la base de datos de Neon para pruebas.
  - Al menos una persona con experiencia en JavaScript y React que guíe y revise.

## 4. Costo total

| Escenario | Mes tranquilo | Mes con exámenes |
|---|---|---|
| Esperado | ~$2–3 (~₡900–1.300) | ~$8–11 (~₡3.600–4.900) |
| Con Workers Paid ($5), si hiciera falta | ~$7–8 (~₡3.100–3.600) | ~$13–16 (~₡5.800–7.100) |
| Con Resend Pro ($20), si hiciera falta | +$20 (~₡8.900) | +$20 (~₡8.900) |

Los costos de Neon son estimaciones basadas en una base de datos pequeña y en supuestos de horas de actividad.


## 7. Riesgos

| Riesgo | Mitigación |
|---|---|
| Confirmar pagos a mano no escala | Medir el tiempo de confirmación e integrar un procesador cuando sea necesario |
| Caída de Cloudflare o Neon | Plan B manual; los datos están respaldados |
| Cambios de precios o de rumbo de un proveedor (Neon pertenece a Databricks) | PostgreSQL estándar, archivos compatibles con S3 y exportaciones propias |
| Datos de terceros desactualizados | Verificar precios y límites al contratar cada servicio |
