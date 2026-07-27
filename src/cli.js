'use strict';

const readline = require('node:readline');
const { Cart, ProductNotFoundError } = require('./cart');

const PROMPT = '> ';

/**
 * Corre el ciclo interactivo completo: saluda, pide el nombre,
 * procesa comandos de carrito y termina cuando el usuario escribe
 * "bye". Toda la lógica de negocio vive en ./cart; este módulo solo
 * se encarga de la conversación con el usuario.
 *
 * @param {NodeJS.ReadableStream} input
 * @param {NodeJS.WritableStream} output
 * @returns {Promise<void>} resuelve cuando la sesión termina
 */
async function run(input, output) {
  const rl = readline.createInterface({ input, terminal: false });
  const lines = rl[Symbol.asyncIterator]();

  const write = (text) => output.write(`${text}\n`);
  const prompt = () => output.write(PROMPT);

  write('| Por favor ingrese su nombre.');
  prompt();

  const nameStep = await lines.next();
  if (nameStep.done) {
    rl.close();
    return;
  }
  const cart = new Cart();
  write(`| Hola ${firstName(nameStep.value)}! Que deseas modificar en tu carrito?`);

  for (;;) {
    prompt();
    const step = await lines.next();
    if (step.done) {
      break;
    }
    const line = step.value.trim();

    if (/^bye$/i.test(line)) {
      write('| Adiós fue un gusto atenderte!');
      break;
    }

    const command = parseCommand(line);
    if (!command) {
      write(
        '| No entendí ese comando. Usa "<id_producto> <cantidad>", por ejemplo "12345 5". Que más deseas hacer?'
      );
      continue;
    }

    try {
      const { removed } = cart.apply(command.productId, command.delta);
      if (removed && cart.isEmpty()) {
        write('| Tu carrito está vacío, que más deseas hacer?');
      } else {
        printCart(write, cart);
      }
    } catch (err) {
      if (err instanceof ProductNotFoundError) {
        write(
          `| Oops parece que no tienes el producto ${command.productId} agregado a tu carrito. Que más deseas hacer?`
        );
      } else {
        throw err;
      }
    }
  }

  rl.close();
}

function printCart(write, cart) {
  write('| Tu carrito es:');
  for (const item of cart.items()) {
    write(`|   - ${item.productId} con ${item.quantity} unidades`);
  }
  write('| Que más deseas hacer?');
}

/**
 * Interpreta una línea con el formato "<id_producto> <cantidad>"
 * separado por espacios. Retorna null si el formato es inválido.
 *
 * @param {string} line
 * @returns {{ productId: string, delta: number } | null}
 */
function parseCommand(line) {
  const parts = line.split(/\s+/).filter(Boolean);
  if (parts.length !== 2) {
    return null;
  }
  const [productId, quantityStr] = parts;
  if (!/^-?\d+$/.test(quantityStr)) {
    return null;
  }
  return { productId, delta: parseInt(quantityStr, 10) };
}

/**
 * Extrae el primer nombre de pila para usarlo en el saludo.
 * @param {string} fullName
 * @returns {string}
 */
function firstName(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts.length > 0 ? parts[0] : 'amigo';
}

module.exports = { run, parseCommand, firstName };