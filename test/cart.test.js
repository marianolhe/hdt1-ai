'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Cart, ProductNotFoundError } = require('../src/cart');

test('alta de producto nuevo', () => {
  const cart = new Cart();

  const result = cart.apply('12345', 5);

  assert.equal(result.removed, false);
  assert.equal(cart.isEmpty(), false);
  assert.deepEqual(cart.items(), [{ productId: '12345', quantity: 5 }]);
});

test('cambio incrementa la cantidad de un producto existente', () => {
  const cart = new Cart();
  cart.apply('12345', 5);

  const result = cart.apply('12345', 3);

  assert.equal(result.removed, false);
  assert.deepEqual(cart.items(), [{ productId: '12345', quantity: 8 }]);
});

test('baja exacta vacia el carrito', () => {
  const cart = new Cart();
  cart.apply('12345', 5);

  const result = cart.apply('12345', -5);

  assert.equal(result.removed, true);
  assert.equal(cart.isEmpty(), true);
});

test('baja por debajo de cero elimina el producto por completo', () => {
  const cart = new Cart();
  cart.apply('12345', 3);

  const result = cart.apply('12345', -10);

  assert.equal(result.removed, true);
  assert.equal(cart.isEmpty(), true);
});

test('baja de un producto inexistente lanza ProductNotFoundError', () => {
  const cart = new Cart();

  assert.throws(() => cart.apply('12345', -5), ProductNotFoundError);
  assert.equal(cart.isEmpty(), true);
});

test('el error de producto inexistente no modifica otros productos del carrito', () => {
  const cart = new Cart();
  cart.apply('456', 29);

  assert.throws(() => cart.apply('999', -1), ProductNotFoundError);
  assert.deepEqual(cart.items(), [{ productId: '456', quantity: 29 }]);
});

test('items conserva el orden de insercion', () => {
  const cart = new Cart();
  cart.apply('111', 1);
  cart.apply('222', 2);
  cart.apply('333', 3);

  assert.deepEqual(
    cart.items().map((item) => item.productId),
    ['111', '222', '333']
  );
});

test('un producto eliminado y luego re-agregado va al final del orden', () => {
  const cart = new Cart();
  cart.apply('111', 1);
  cart.apply('222', 2);
  cart.apply('111', -1); // elimina 111
  cart.apply('111', 5); // se re-agrega

  assert.deepEqual(
    cart.items().map((item) => item.productId),
    ['222', '111']
  );
});

test('un carrito nuevo esta vacio', () => {
  const cart = new Cart();
  assert.equal(cart.isEmpty(), true);
  assert.deepEqual(cart.items(), []);
});
