# Shop 502 — TUI de carrito anónimo

Prueba de concepto (POC) de una interfaz de texto (TUI) para el manejo del
carrito de compras de un usuario anónimo en la plataforma de e-commerce
**Shop 502**. El usuario ingresa su nombre y luego modifica su carrito con
comandos sencillos hasta que decide salir.

## Cómo funciona

El programa lee comandos de la entrada estándar con el formato:

```
<id_producto> <cantidad>
```

- Una **cantidad positiva** suma unidades (alta de un producto nuevo o
  cambio de uno existente).
- Una **cantidad negativa** resta unidades (baja).
- Si la cantidad resultante llega a **cero o menos**, el producto se
  elimina por completo del carrito.
- Restar un producto que no está en el carrito muestra un aviso y no
  modifica nada.
- El comando `bye` termina la sesión.

### Ejemplo de sesión

```
| Por favor ingrese su nombre.
> Rodrigo Custodio
| Hola Rodrigo! Que deseas modificar en tu carrito?
> 12345 5
| Tu carrito es:
|   - 12345 con 5 unidades
| Que más deseas hacer?
> 12345 -5
| Tu carrito está vacío, que más deseas hacer?
> 12345 -5
| Oops parece que no tienes el producto 12345 agregado a tu carrito. Que más deseas hacer?
> 456 29
| Tu carrito es:
|    - 456 con 29 unidades
| Que más deseas hacer?
> bye
| Adiós fue un gusto atenderte!
```

## Requisitos

- [Node.js](https://nodejs.org/) 20 o superior.
- No hay dependencias de runtime; `esbuild` es la única dependencia y solo
  se usa para generar el binario (ver más abajo).

## Uso

```bash
# Instalar dependencias de desarrollo
npm install

# Ejecutar la TUI
npm start
```

## Desarrollo

```bash
# Verificar la sintaxis de todos los archivos fuente
npm run lint

# Ejecutar los tests
npm test

# Ejecutar los tests con reporte de cobertura
npm run test:coverage
```

La lógica de dominio (`src/cart.js`) está separada de la interfaz
(`src/cli.js`) para poder probarla de forma aislada. La cobertura de tests
se mantiene por encima del 80 % exigido por Shop 502.

## Estructura del proyecto

```
.
├── index.js                 # punto de entrada
├── sea-config.json          # configuración para empaquetar el binario nativo
├── src/
│   ├── cart.js              # lógica de dominio: altas, bajas y cambios
│   └── cli.js               # ciclo de lectura/escritura de la TUI
├── test/
│   ├── cart.test.js
│   └── cli.test.js
└── .github/workflows/
    ├── ci.yml               # tests en cada PR y push a main
    └── cd.yml               # publica los binarios como Artifacts al mergear a main
```

## Integración y entrega continua (CI/CD)

- **CI** (`.github/workflows/ci.yml`): en cada pull request y en cada push a
  `main` se ejecutan el lint y los tests con cobertura. Una PR no puede
  mezclarse si el pipeline falla.
- **CD** (`.github/workflows/cd.yml`): al hacer merge a `main` se compila un
  binario autónomo para **Linux, macOS y Windows** usando la característica
  oficial de Node.js *Single Executable Applications* (SEA) y se publican los
  tres como **GitHub Artifacts** (pestaña *Actions* → ejecución → *Artifacts*).

## Flujo de trabajo

El repositorio sigue [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow):
nunca se hace commit directo a `main`, cada cambio vive en su propia rama y se
integra mediante una pull request que **debe ser aprobada por un desarrollador
distinto al autor**.

Para incorporarte con tus propias herramientas de agentic coding, consulta
[`AGENTS.md`](AGENTS.md).

## Licencia

Distribuido bajo licencia MIT. Consulta el archivo [`LICENSE`](LICENSE).
