type DatosDeLaPersona = Record<"nombre" | "apellidos" | "username" | "correo", string | null>;

export const ERROR_DE_LARGO = "La contraseña debe tener de 10 a 128 caracteres.";
export const ERROR_DE_COMPOSICION = "La contraseña debe tener al menos 2 números y un símbolo, como ! o #.";
export const ERROR_DE_CONTRASENA_ADIVINABLE =
  "Esa contraseña es fácil de adivinar. Evitá tu nombre, tu correo, palabras como «contraseña» y series como 12345.";

const CARACTERES_DISTINTOS_MINIMOS = 6;

const PALABRAS_COMUNES = [
  "contrasena", "password", "passw0rd", "p@ssword", "p@ssw0rd", "clave", "secreto", "secret", "admin", "usuario",
  "bienvenido", "welcome", "letmein", "iloveyou", "teamo", "tequiero", "princesa", "princess", "football", "futbol",
  "baseball", "superman", "pokemon", "dragon", "monkey", "abc", "1q2w3e4r5t", "1q2w3e4r", "1qaz2wsx", "tutorias",
  "tutoria", "estudiante", "costarica", "puravida", "saprissa", "alajuelense",
];

const SERIES = [
  ...obtenerSeries("01234567890", 3),
  ...["abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"].flatMap((fila) => obtenerSeries(fila, 4)),
];

/**
 * Devuelve el error, o undefined si la contraseña sirve.
 * Tener números y símbolos no basta, porque «Password12!» es previsible. Por eso también quita lo que alguien
 * probaría primero y revisa si queda suficiente variedad.
 */
export function revisarContrasena(contrasena: string, persona: DatosDeLaPersona) {
  if (contrasena.length < 10 || contrasena.length > 128) return ERROR_DE_LARGO;
  if (!/\d.*\d/s.test(contrasena) || !/[^\p{L}\p{M}\p{N}\s]/u.test(contrasena)) return ERROR_DE_COMPOSICION;

  const partesPrevisibles = [...obtenerDatosPrevisibles(persona), ...PALABRAS_COMUNES, ...SERIES];
  const resto = partesPrevisibles.reduce(
    (texto, parte) => texto.replaceAll(parte, " "),
    quitarMayusculasYTildes(contrasena),
  );
  const caracteresDistintos = new Set(resto.replace(/\s/g, ""));
  return caracteresDistintos.size < CARACTERES_DISTINTOS_MINIMOS ? ERROR_DE_CONTRASENA_ADIVINABLE : undefined;
}

/** Cada dato completo y por partes: «ana.mora» también aporta «ana» y «mora». Primero los más largos. */
function obtenerDatosPrevisibles({ nombre, apellidos, username, correo }: DatosDeLaPersona) {
  return [nombre, apellidos, username, correo?.split("@")[0]]
    .map((dato) => quitarMayusculasYTildes(dato ?? ""))
    .flatMap((dato) => [dato, ...dato.split(/[^a-z0-9]+/)])
    .filter((dato) => dato.length >= 3)
    .sort((unDato, otroDato) => otroDato.length - unDato.length);
}

/** Todos los tramos de ese largo, hacia adelante y hacia atrás: «123», «234»… «321». */
function obtenerSeries(caracteres: string, largo: number) {
  const alReves = [...caracteres].reverse().join("");
  return [caracteres, alReves].flatMap((fila) =>
    Array.from({ length: fila.length - largo + 1 }, (_, inicio) => fila.slice(inicio, inicio + largo)),
  );
}

function quitarMayusculasYTildes(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}
