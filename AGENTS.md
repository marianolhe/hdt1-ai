# AGENTS.md

Guía para que cualquier herramienta de agentic coding o desarrollador nuevo pueda integrarse rápido a este repositorio.

## Qué es este proyecto

Prueba de concepto de una TUI (Text User Interface) para manejar el carrito de compras de un usuario anónimo en Shop 502. El usuario ingresa su nombre y luego comandos con el formato:

```
<id_producto> <cantidad>
```

Cantidades positivas suman unidades (alta o cambio), cantidades negativas restan unidades (baja). Si la cantidad resultante llega a 0 o menos, el producto se elimina del carrito. El comando `bye` termina la sesión.

## Stack

- **JavaScript vanilla** sobre Node.js 20+ (CommonJS, sin TypeScript, sin frameworks).
- **Cero dependencias de runtime.** La app (`index.js`, `src/`) no importa ningún paquete de npm.
- **Tests:** el test runner y el reporte de cobertura son los integrados en Node (`node:test`, `node:assert/strict`, `--experimental-test-coverage`) — no se usa Jest/Mocha/Chai.
- **`esbuild` es la única dependencia del proyecto**, y es de build (`devDependencies`), no de runtime: solo se usa para empaquetar `index.js` y sus módulos locales en un único archivo, necesario para poder generar el binario nativo en CD (ver más abajo). No se usa en desarrollo normal ni en los tests.

## Estructura del repo

```
.
├── index.js                  # punto de entrada del programa
├── sea-config.json           # config para empaquetar el binario nativo (CD)
├── src/
│   ├── cart.js                # lógica de dominio (altas, bajas, cambios)
│   └── cli.js                 # ciclo de lectura/escritura de la TUI
├── test/
│   ├── cart.test.js
│   └── cli.test.js
└── .github/
    ├── workflows/ci.yml        # tests en cada PR y en cada push a main
    └── workflows/cd.yml        # publica binarios como GitHub Artifacts al hacer merge a main
```

`src/cart.js` no importa nada de `src/cli.js`: la lógica de negocio es independiente de la interfaz para poder probarla de forma aislada.

## Comandos esenciales

```bash
# Instalar (solo instala esbuild, de build; no hay dependencias de runtime)
npm install

# Correr el programa localmente
npm start

# Correr todos los tests
npm test

# Correr tests con reporte de cobertura
npm run test:coverage

# Verificar sintaxis de todos los archivos fuente
npm run lint
```

## Cómo se genera el binario (solo relevante para CD)

Node.js no compila JS a un binario nativo por sí solo, así que el pipeline de CD usa la característica oficial de Node llamada **Single Executable Applications (SEA)**:

1. `npm run build:bundle` — usa `esbuild` para juntar `index.js` + `src/*.js` en un solo archivo (`dist/bundle.cjs`), porque SEA no soporta `require()` a archivos sueltos del proyecto, solo al archivo principal.
2. `node --experimental-sea-config sea-config.json` — genera un "blob" con el código de la app.
3. Se copia el binario de `node` y se le inyecta ese blob con `postject`, produciendo un ejecutable autónomo que no necesita tener Node.js instalado para correr.

Esto solo se ejecuta en CI/CD (ver `.github/workflows/cd.yml`); en desarrollo normal simplemente se usa `npm start`.

## Convenciones de código

- Nombres de tests en español, describiendo el escenario: `'baja exacta vacia el carrito'`.
- Toda función/clase exportada lleva un comentario JSDoc en español.
- Los mensajes que la TUI imprime al usuario van siempre precedidos de `| ` (ver mocks de UX); las entradas del usuario se leen tras el prompt `> `.
- `'use strict';` al inicio de cada archivo.
- No se agregan dependencias de runtime sin discutirlo con el equipo; el objetivo del POC es mantenerlo en JavaScript vanilla.

## Flujo de trabajo (GitHub Flow)

1. Nunca se hace commit directo a `main`.
2. Cada cambio vive en una rama descriptiva: `feature/...`, `fix/...`, `chore/...`.
3. Se abre una Pull Request hacia `main`; **debe ser aprobada por un desarrollador distinto al autor** antes de mezclarse.
4. El pipeline de CI (`ci.yml`) corre automáticamente en la PR: lint, build y tests con cobertura. La PR no se mezcla si el pipeline falla.
5. Al mezclar a `main`, el pipeline de CD (`cd.yml`) compila el binario para linux/windows/macos y los publica como GitHub Artifacts.

## Antes de abrir una PR

- [ ] `npm run lint` sin errores
- [ ] `npm run test:coverage` en verde, sin bajar la cobertura por debajo del 80%
- [ ] Si se agregó lógica nueva al carrito o a la TUI, se agregaron tests que la cubran