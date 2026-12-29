import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ERROR_DE_COMPOSICION,
  ERROR_DE_CONTRASENA_ADIVINABLE,
  ERROR_DE_LARGO,
  revisarContrasena,
} from "./cuentas.contrasena.ts";

const persona = { nombre: "Ana", apellidos: "Mora Solís", username: "anita_cr", correo: "ana.solis99@gmail.com" };

test("se rechaza una contraseña que alguien adivinaría sin conocer a la persona", () => {
  const adivinables = [
    "1234567890!",
    "0987654321#",
    "aaaaaaaaaa11!",
    "1212121212!",
    "qwertyuiop12!",
    "abc123abc123!",
    "Password123!",
    "P@ssw0rd2026",
    "Contraseña2026!",
    "MiClave12345!",
  ];
  for (const contrasena of adivinables) {
    assert.equal(revisarContrasena(contrasena, persona), ERROR_DE_CONTRASENA_ADIVINABLE, contrasena);
  }
});

test("se rechaza una contraseña hecha con los datos de la persona, con o sin tildes", () => {
  for (const contrasena of ["AnaMora2005!", "solis-solis-11", "Anita_CR_2005", "ana.solis99!!"]) {
    assert.equal(revisarContrasena(contrasena, persona), ERROR_DE_CONTRASENA_ADIVINABLE, contrasena);
  }
});

test("se acepta una contraseña difícil, aunque contenga algo común", () => {
  for (const contrasena of ["una clave larga 27!", "puerta-abierta-48", "Xk9#mQ2$vL", "montaña, río y luna 85"]) {
    assert.equal(revisarContrasena(contrasena, persona), undefined, contrasena);
  }
});

test("la contraseña lleva al menos 2 números y un símbolo, y un espacio no cuenta como símbolo", () => {
  for (const contrasena of ["puerta-abierta", "puerta-abierta-4", "puertaabierta48", "puerta abierta 48"]) {
    assert.equal(revisarContrasena(contrasena, persona), ERROR_DE_COMPOSICION, contrasena);
  }
});

test("la contraseña lleva de 10 a 128 caracteres", () => {
  assert.equal(revisarContrasena("Xk9#mQ2$v", persona), ERROR_DE_LARGO);
  assert.equal(revisarContrasena("Xk9#mQ2$vL".repeat(13), persona), ERROR_DE_LARGO);
});
