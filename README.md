# Plataforma de tutorías para estudiantes del TEC

Aplicación web para encontrar un tutor verificado antes de un examen, reservar solo o en grupo y pagar en un mismo lugar.

El servicio es independiente del TEC.

## La necesidad

Muchos estudiantes de primeros años llegan a los exámenes de cursos como Cálculo o Física con dudas que no pudieron resolver por su cuenta. Conseguir ayuda suele ser caro, depende de conocer a alguien y obliga a coordinar todo por WhatsApp.

Esta es nuestra hipótesis principal, y queremos validarla con entrevistas y un piloto.

## La idea

- **Tutores verificados:** estudiantes que ya aprobaron el curso con buena nota, con reseñas de quienes asistieron a sus sesiones.
- **Sesiones grupales:** el costo se divide entre 4 personas.
- **Todo en un lugar:** horarios, invitaciones, pagos y recordatorios.

No prometemos que alguien apruebe un curso ni buscamos sustituir las tutorías del DOP. Ofrecemos una alternativa más personalizada.

## Qué queremos desarrollar

La primera versión cubre dos cursos, Cálculo Diferencial e Integral y Física I, con sesiones de 2 horas presenciales o virtuales.

- **Estudiantes:** buscar tutor, reservar o crear un grupo, pagar por SINPE Móvil y calificar la sesión.
- **Tutores:** publicar horarios y ver sus sesiones.
- **Administración:** aprobar tutores, confirmar pagos y gestionar cancelaciones.

**Estado actual:** la base técnica está lista y sigue la etapa 1, cuentas y acceso. Todavía no hay funciones disponibles para usuarios.

## Cómo colaborar

No hace falta programar para ayudar:

| Si te interesa | Puedes ayudar con | Empieza por |
|---|---|---|
| Programar | Construir una historia de usuario | [Orden de construcción](HISTORIAS_DE_USUARIO.md#orden-de-construcción) |
| Diseñar | Pantallas claras, accesibles y cómodas en el celular | [Épica 10](HISTORIAS_DE_USUARIO.md#épica-10-una-experiencia-confiable) |
| Investigar o hablar con estudiantes | Entrevistas y validación del problema | [Antes de lanzar](MVP.md#8-antes-de-lanzar) |
| Temas legales, tributarios u operativos | Resolver las reglas que faltan definir | [Decisiones pendientes](HISTORIAS_DE_USUARIO.md#decisiones-pendientes) |

Para elegir una tarea de programación:

1. Busca la primera etapa sin terminar en el orden de construcción.
2. Elige una historia de esa etapa y lee sus criterios: indican cuándo está terminada.
3. Si tiene una marca como (P2), depende de una decisión pendiente. Consúltala antes de empezar.
4. Avisa cuál vas a tomar, para no duplicar trabajo.
5. Trabaja en una rama propia y abre un pull request. Otra persona lo revisa antes de unirlo a `main`.

**Contacto:** para colaborar, avisar de una tarea o resolver dudas, escribe a [eliasquial24@gmail.com](mailto:eliasquial24@gmail.com).

## Ejecutar el proyecto

Requiere Node.js 22.19 o superior.

1. Clona el repositorio y ejecuta `npm install`.
2. Copia `.env.example` como `.env`. Para ver la página inicial no hace falta completar los valores.
3. Ejecuta `npm run dev` y abre `http://localhost:5173`.

Para usar las cuentas, completa además en `.env`:

- `DATABASE_URL`: la conexión de una base de datos vacía en [Neon](https://neon.com). Crea sus tablas una sola vez con `npm run db:crear`.
- `BETTER_AUTH_SECRET`: un texto secreto al azar, de 32 caracteres o más.
- `BETTER_AUTH_URL`: `http://localhost:5173`.
- `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`, solo para entrar con Google: en [Google Cloud](https://console.cloud.google.com/apis/credentials), crea un cliente de OAuth de tipo aplicación web con la dirección de retorno `http://localhost:5173/api/auth/callback/google`.

Sin `RESEND_API_KEY` no se envían correos: su contenido aparece en la terminal.

Antes de abrir un pull request, ejecuta `npm test`, `npm run typecheck` y `npm run build`.

El código está en `src/frontend` (páginas y componentes) y `src/backend` (lógica por módulos, base de datos e integraciones). Usa React Router, TypeScript y Tailwind sobre Cloudflare Workers.

Las credenciales y los archivos de asistentes de IA no se suben al repositorio.

## Documentos

- [MVP.md](MVP.md): problema, alcance, precios y metas del piloto.
- [HISTORIAS_DE_USUARIO.md](HISTORIAS_DE_USUARIO.md): qué necesita cada usuario y en qué orden se construye.
- [ARQUITECTURA.md](ARQUITECTURA.md): herramientas elegidas, razones y costos.
- [MODELO_DE_DATOS.md](MODELO_DE_DATOS.md): qué guarda la plataforma y cómo se relaciona.
