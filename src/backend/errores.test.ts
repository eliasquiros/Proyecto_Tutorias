import assert from "node:assert/strict";
import { test } from "node:test";
import { DrizzleQueryError } from "drizzle-orm/errors";
import { describirErrorSinDatos } from "./errores.ts";

test("una falla de la base de datos no deja el token de sesión en los registros", () => {
  const fallaDeConexion = new Error("sin conexión");
  const consultaFallida = new DrizzleQueryError("select * from accesos where token = $1", ["TOKEN-SECRETO"], fallaDeConexion);
  const errorDeBetterAuth = new Error("Failed to get session", { cause: consultaFallida });

  for (const error of [consultaFallida, errorDeBetterAuth]) {
    const descripcion = describirErrorSinDatos(error);
    assert.ok(!descripcion.includes("TOKEN-SECRETO"), descripcion);
    assert.ok(descripcion.startsWith("sin conexión"));
  }
});
