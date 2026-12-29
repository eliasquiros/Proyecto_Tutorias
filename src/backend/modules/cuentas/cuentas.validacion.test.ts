import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DESTINO_POR_DEFECTO,
  ERROR_DE_EDAD,
  normalizarCorreo,
  obtenerDestinoSeguro,
  validarDatosDeRegistro,
} from "./cuentas.validacion.ts";

const registroValido = {
  nombre: "Ana",
  apellidos: "Mora Solís",
  correo: "ana@gmail.com",
  username: "ana.mora",
  contrasena: "una clave larga 27!",
  fechaNacimiento: "2005-03-10",
  codigoDeInvitacion: "",
};

test("un enlace manipulado no puede llevar a otro sitio después de entrar", () => {
  const destinosPeligrosos = [
    "https://otro.com",
    "//otro.com",
    "/\\otro.com",
    "/a/..//otro.com",
    "/\t/otro.com",
    "javascript:alert(1)",
  ];
  for (const destino of destinosPeligrosos) {
    assert.equal(obtenerDestinoSeguro(destino), DESTINO_POR_DEFECTO, destino);
  }
});

test("después de entrar se vuelve a la página pedida, con sus parámetros", () => {
  assert.equal(obtenerDestinoSeguro("/reservar?curso=1&tutor=2"), "/reservar?curso=1&tutor=2");
});

test("un nombre de usuario se guarda igual aunque se escriba con mayúsculas o espacios", () => {
  const { datos } = validarDatosDeRegistro({
    ...registroValido,
    username: " Ana.Mora ",
  });
  assert.equal(datos?.username, "ana.mora");
});

test("un nombre de usuario no puede parecer un correo, porque se confundirían al entrar", () => {
  assert.ok(validarDatosDeRegistro({ ...registroValido, username: "ana@mora" }).error);
});

test("un correo que Better Auth rechaza se avisa como mal escrito, sin llegar a la pantalla de error", () => {
  for (const correo of ["josé@gmail.com", "ana..mora@gmail.com", "ana@gmail.c"]) {
    assert.equal(normalizarCorreo(correo), null, correo);
  }
  assert.equal(normalizarCorreo(" Ana@Gmail.com "), "ana@gmail.com");
});

test("no se aceptan fechas de nacimiento inexistentes ni futuras", () => {
  for (const fechaNacimiento of ["2005-02-30", "2999-01-01", ""]) {
    assert.ok(validarDatosDeRegistro({ ...registroValido, fechaNacimiento }).error, fechaNacimiento);
  }
});

test("solo se registra quien ya cumplió 18 años, según la fecha de Costa Rica", (contexto) => {
  // En Costa Rica todavía es 14 de marzo de 2026
  contexto.mock.timers.enable({ apis: ["Date"], now: new Date("2026-03-15T03:00:00Z") });
  const obtenerError = (fechaNacimiento: string) => validarDatosDeRegistro({ ...registroValido, fechaNacimiento }).error;

  assert.equal(obtenerError("2008-03-14"), undefined);
  assert.equal(obtenerError("2008-03-15"), ERROR_DE_EDAD);
});
