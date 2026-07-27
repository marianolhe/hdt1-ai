'use strict';

/**
 * Error lanzado cuando se intenta dar de baja o modificar un producto
 * que no existe en el carrito.
 */
class ProductNotFoundError extends Error {
  constructor(productId) {
    super(`product "${productId}" not found in cart`);
    this.name = 'ProductNotFoundError';
    this.productId = productId;
  }
}

/**
 * Cart mantiene el estado del carrito de un usuario anónimo durante
 * su sesión. Es la lógica de dominio pura: no sabe nada de la TUI.
 * No es seguro para uso concurrente.
 */
class Cart {
  #quantities = new Map();
  #order = []; // conserva el orden de inserción para una salida determinista

  /**
   * Aplica un delta (positivo o negativo) a la cantidad de productId
   * en el carrito.
   *
   *  - Si el producto no existe y delta es negativo, lanza
   *    ProductNotFoundError y el carrito no se modifica.
   *  - Si la cantidad resultante es menor o igual a 0, el producto se
   *    elimina por completo del carrito (no se permiten cantidades
   *    negativas ni líneas en cero).
   *  - En cualquier otro caso, la cantidad se actualiza (alta si no
   *    existía, cambio si ya existía).
   *
   * @param {string} productId
   * @param {number} delta
   * @returns {{ removed: boolean }}
   */
  apply(productId, delta) {
    const exists = this.#quantities.has(productId);

    if (!exists && delta < 0) {
      throw new ProductNotFoundError(productId);
    }

    const current = exists ? this.#quantities.get(productId) : 0;
    const newQuantity = current + delta;

    if (newQuantity <= 0) {
      if (exists) {
        this.#quantities.delete(productId);
        this.#order = this.#order.filter((id) => id !== productId);
      }
      return { removed: true };
    }

    if (!exists) {
      this.#order.push(productId);
    }
    this.#quantities.set(productId, newQuantity);
    return { removed: false };
  }

  /** @returns {boolean} true si el carrito no tiene ningún producto */
  isEmpty() {
    return this.#quantities.size === 0;
  }

  /**
   * @returns {{ productId: string, quantity: number }[]} productos en
   * el orden en que fueron agregados por primera vez.
   */
  items() {
    return this.#order.map((productId) => ({
      productId,
      quantity: this.#quantities.get(productId),
    }));
  }
}

module.exports = { Cart, ProductNotFoundError };
