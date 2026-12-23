import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

// Revisión estática: no reemplaza probar con un lector de pantalla, pero evita que vuelvan los descuidos de la auditoría.
const raiz = join(import.meta.dirname, "..");

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? archivos(p) : /\.tsx?$/.test(n) ? [p] : [];
  });
}

const codigo = [...archivos(join(raiz, "src")), ...archivos(join(raiz, "app"))].map((p) => ({ p, s: readFileSync(p, "utf8") }));

test("cada pestaña de cada rol tiene etiqueta para el lector de pantalla", () => {
  for (const grupo of ["(client-tabs)", "(driver-tabs)", "(restaurante-tabs)", "(soporte-tabs)"]) {
    const s = readFileSync(join(raiz, "app", grupo, "_layout.tsx"), "utf8");
    const titulos = (s.match(/title: "/g) ?? []).length;
    const etiquetas = (s.match(/tabBarAccessibilityLabel: "/g) ?? []).length;
    assert.ok(titulos > 0, grupo);
    assert.equal(etiquetas, titulos, `${grupo}: ${etiquetas} etiquetas para ${titulos} pestañas`);
  }
});

test("los chips y filtros tocables miden 44 px o más", () => {
  // Etiqueta de apertura de Pressable/Pulsa (hasta el primer «>» que cierra la línea) con alto fijo menor a 44 px
  // y sin hitSlop que lo complete. Las vistas decorativas pueden ser más chicas.
  const chicos = codigo.flatMap(({ p, s }) =>
    [...s.matchAll(/<(?:Pressable|Pulsa)\b[\s\S]*?>\s*\n/g)].flatMap((m) => {
      const alto = /className=[{"`][^\n]*?\bh-\[(\d+)px\]/.exec(m[0]);
      return alto && Number(alto[1]) < 44 && !/hitSlop/.test(m[0]) ? [`${p.replace(raiz, "")}: h-[${alto[1]}px]`] : [];
    }),
  );
  assert.deepEqual(chicos, []);
});

test("sin console.log en la app (los errores pasan por registrarError)", () => {
  const conLog = codigo.filter(({ p, s }) => !p.endsWith("registro.ts") && /console\.(log|error)\(/.test(s)).map(({ p }) => p.replace(raiz, ""));
  assert.deepEqual(conLog, []);
});

test("sin any en la app", () => {
  const conAny = codigo.filter(({ s }) => /:\s*any\b|<any>|as any\b/.test(s)).map(({ p }) => p.replace(raiz, ""));
  assert.deepEqual(conAny, []);
});
