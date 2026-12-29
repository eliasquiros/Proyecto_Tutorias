# MVP: Plataforma de tutorías para estudiantes del TEC

## 1. La idea

Una plataforma web para que estudiantes del TEC encuentren un tutor verificado para su próximo examen, reserven solos o con compañeros y paguen, sin depender de contactos personales ni de coordinar todo por WhatsApp.

Los tutores son estudiantes que ya aprobaron el curso con buena nota. El servicio es independiente del TEC.

## 2. El problema

**Hipótesis principal:** estudiantes de los primeros años llegan a los exámenes de cursos como Matemática General, Discreta, Cálculo Diferencial o Física I, entre otros, con dudas que no resolvieron por su cuenta, y necesitan que alguien que domine el curso les explique y practique con ellos, a un precio que puedan pagar.



**Lo que todavía no sabemos:**

- Por qué exactamente se les complica el curso.
- Si la tutoría mejora sus resultados.
- Cuántos pagarían realmente, más allá de la intención.

Estos puntos se validan con entrevistas a estudiantes y con el piloto.

## 3. Qué resolvemos

| Problema del estudiante | Cómo lo resolvemos |
|---|---|
| Se acerca el examen y no entiendo | Sesión con alguien que domina el curso, enfocada en los temas que indique |
| Es caro | Sesiones grupales: se divide el costo entre 4 personas |
| No sé en quién confiar | Tutor con nota verificada y reseñas de estudiantes que asistieron |
| Coordinar horarios, grupos y pagos es engorroso | Horarios publicados, cupos, invitación a amigos y pago en un solo lugar |

**No prometemos:** que el estudiante apruebe el curso, sustituir la IA o las tutorías del DOP, sino ofrecer alternativa de aprendizaje y preparación más personalizada y enfocada

**Propuesta de valor:** encontrá un tutor verificado para tu próximo examen y dividí el costo con tus compañeros.

## 4. Para quién es

- **Cliente inicial:** estudiante de primeros años con un examen cerca, que ya intentó estudiar y está dispuesto a pagar.
- **Tutor:** estudiante con buen dominio del curso que quiere generar ingresos con horarios flexibles.
- **Aún no es cliente:** quien considera que la IA, YouTube o el DOP le bastan.

## 5. Qué incluye el MVP

### Alcance

- **Cursos:** Cálculo Diferencial e Integral y Física I.
- **Formato:** sesiones de 2 horas.
- **Modalidad:** presencial en 1 o 2 lugares aprobados, o virtual.
- **Plataforma:** web adaptada al celular.

### Precios iniciales (por validar)

| Oferta | Precio |
|---|---|
| Grupal, de 4 personas | ₡3.000 por persona |
| Grupal que quedó en 3 personas | ₡4.000 por persona, solo si las 3 aceptan |
| Individual | ₡8.000 por sesión |

La plataforma cobra una comisión por sesión. Si el espacio presencial tiene costo, se suma aparte.

### Lo que puede hacer cada usuario

**Estudiante**
- Buscar tutor por curso y fecha.
- Ver el perfil del tutor: nota obtenida, modalidad y reseñas.
- Reservar una sesión individual o crear un grupo e invitar compañeros con un enlace.
- Pagar por SINPE Móvil y subir el comprobante.
- Indicar los temas que quiere repasar.
- Recibir confirmación y recordatorio.
- Calificar la sesión.

**Tutor**
- Crear su perfil y publicar horarios.
- Ver sus sesiones confirmadas.

**Administración**
- Aprobar tutores y verificar su nota.
- Confirmar pagos.
- Gestionar cancelaciones y reembolsos.
- Registrar los pagos a tutores.

### Reglas básicas

- Un grupo se confirma con 4 pagos aprobados. Si al vencer el plazo solo hay 3, pueden continuar pagando ₡1.000 más cada una (₡4.000 en total). Si alguna no acepta, o hay menos de 3, se cancela y se devuelve todo el dinero.
- Solo puede dejar una reseña quien asistió a la sesión.
- Las sesiones presenciales se realizan solo en lugares aprobados, nunca en casas particulares.

### Fuera del MVP

Chat interno, pago con tarjeta, app nativa, seguimiento del progreso, planes semanales, funciones con IA, más cursos y más sedes.

## 6. Valor para la comunidad

- **Acceso:** el formato grupal acerca la tutoría a quien no puede pagar una clase individual.
- **Confianza:** tutores verificados en lugar de recomendaciones informales.
- **Ingresos estudiantiles:** estudiantes con buen rendimiento obtienen un ingreso compatible con sus estudios.
- **Complemento, no competencia:** el servicio suma a las tutorías del DOP y a la IA, sin reemplazarlas.

El impacto en la aprobación no está demostrado. Se medirá en el piloto y no se comunicará como garantía.

## 7. Cómo sabremos si funciona

Metas para la primera ronda de exámenes del piloto:

| Indicador | Meta |
|---|---|
| Sesiones grupales pagadas | 10 |
| Grupos creados que logran completarse | 70% |
| Satisfacción promedio | 4,5 de 5 |
| Estudiantes que vuelven a reservar para el siguiente examen | 40% |

Si los grupos no se completan, se revisa el modelo grupal. Si no se venden sesiones, se revisa la oferta antes de agregar funciones.

## 8. Antes de lanzar

- [ ] Entrevistar de 8 a 10 estudiantes para validar el problema.
- [ ] Reclutar 2 o 3 tutores verificados por curso.
- [ ] Definir la sede inicial y los lugares presenciales aprobados.
- [ ] Si se usan espacios del TEC, confirmar con quien los administra que se permite una actividad cobrada.
- [x] Definir la [política de cancelación](HISTORIAS_DE_USUARIO.md#política-de-cancelación), ausencias y reembolsos.
- [ ] Cumplir la protección de datos personales y revisar obligaciones tributarias.
- [ ] Invitar primero a quienes en la encuesta aceptaron probar la app o pidieron aviso.

## 9. Riesgos principales

| Riesgo | Cómo lo mitigamos |
|---|---|
| Faltan tutores en semanas de exámenes | Reclutar con anticipación, limitar cupos y priorizar grupos |
| La demanda se concentra en pocas semanas | Costos fijos mínimos y alquiler de espacios solo con grupos confirmados |
| Tutor y estudiante acuerdan por fuera | Valor en grupos, reseñas, reemplazo de tutor y facilidad de pago |
| La intención de uso no se convierte en compras | Validar con el piloto antes de invertir en más funciones |
