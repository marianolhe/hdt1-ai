'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Readable, Writable } = require('node:stream');
const { run } = require('../src/cli');

function makeInput(lines) {
  return Readable.from(`${lines.join('\n')}\n`);
}

function makeOutput() {
  const chunks = [];
  const output = new Writable({
    write(chunk, _enc, callback) {
      chunks.push(chunk.toString());
      callback();
    },
  });
  output.text = () => chunks.join('');
  return output;
}

test('escenario completo del mock de UX', async () => {
  // Nota: el mock original tiene una inconsistencia (se ingresa el
  // producto "12345" pero la respuesta muestra "1234"); se asume que
  // fue un error de tipeo en el mock y aquí se usa el mismo id en la
  // entrada y en la salida.
  const output = makeOutput();

  await run(
    makeInput(['Rodrigo Custodio', '12345 5', '12345 -5', '12345 -5', '456 29', 'bye']),
    output
  );

  const want = [
    '| Por favor ingrese su nombre.',
    '> | Hola Rodrigo! Que deseas modificar en tu carrito?',
    '> | Tu carrito es:',
    '|   - 12345 con 5 unidades',
    '| Que más deseas hacer?',
    '> | Tu carrito está vacío, que más deseas hacer?',
    '> | Oops parece que no tienes el producto 12345 agregado a tu carrito. Que más deseas hacer?',
    '> | Tu carrito es:',
    '|   - 456 con 29 unidades',
    '| Que más deseas hacer?',
    '> | Adiós fue un gusto atenderte!',
    '',
  ].join('\n');

  assert.equal(output.text(), want);
});

test('alta de un producto nuevo se refleja en la salida', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', '111 10', 'bye']), output);

  assert.match(output.text(), /\|\s+- 111 con 10 unidades/);
});

test('cambio incrementa la cantidad existente', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', '111 10', '111 5', 'bye']), output);

  assert.match(output.text(), /\|\s+- 111 con 15 unidades/);
});

test('baja que supera la cantidad disponible vacia el producto', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', '111 3', '111 -10', 'bye']), output);

  assert.match(output.text(), /Tu carrito está vacío, que más deseas hacer\?/);
});

test('comando con formato invalido muestra aviso y no rompe la sesion', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', 'esto no es un comando valido', 'bye']), output);

  assert.match(output.text(), /No entendí ese comando/);
  assert.match(output.text(), /Adiós fue un gusto atenderte!/);
});

test('bye es insensible a mayusculas', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', 'BYE']), output);

  assert.match(output.text(), /Adiós fue un gusto atenderte!/);
});

test('nombre vacio usa un saludo generico', async () => {
  const output = makeOutput();
  await run(makeInput(['', 'bye']), output);

  assert.match(output.text(), /Hola amigo!/);
});

test('cantidad no numerica se trata como comando invalido', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', '12345 cinco', 'bye']), output);

  assert.match(output.text(), /No entendí ese comando/);
});

test('la sesion termina con gracia si el input se corta antes de dar el nombre', async () => {
  const output = makeOutput();
  await run(Readable.from(''), output);

  assert.equal(output.text(), '| Por favor ingrese su nombre.\n> ');
});

test('la sesion termina con gracia si el input se corta sin escribir bye', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', '111 5']), output);

  assert.match(output.text(), /111 con 5 unidades/);
  assert.doesNotMatch(output.text(), /Adiós/);
});

test('multiples productos se muestran en orden de insercion', async () => {
  const output = makeOutput();
  await run(makeInput(['Ana', '111 1', '222 2', 'bye']), output);

  const text = output.text();
  const idx111 = text.indexOf('111 con 1 unidades');
  const idx222 = text.indexOf('222 con 2 unidades');

  assert.ok(idx111 !== -1 && idx222 !== -1 && idx111 < idx222);
});