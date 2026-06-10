import { Injectable, signal, computed, effect } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  readonly #storageKey = 'shopping-cart-items';
  #cartItems = signal<CartItem[]>([]);

  readonly cartItems = this.#cartItems.asReadonly();

  readonly totalItems = computed(() =>
    this.#cartItems().reduce((total, item) => total + item.quantity, 0)
  );

  readonly totalPrice = computed(() =>
    this.#cartItems().reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    )
  );

  constructor() {
    this.loadCart();

    effect(() => {
      this.persistCart(this.#cartItems());
    });
  }

  addItem(product: Product): void {
    if (!this.isValidProduct(product) || product.stock <= 0) {
      return;
    }

    this.#cartItems.update(items => {
      const existingItem = items.find(
        item => item.product.id === product.id
      );

      if (!existingItem) {
        return [...items, { product, quantity: 1 }];
      }

      if (existingItem.quantity >= existingItem.product.stock) {
        return items;
      }

      return items.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    });
  }

  removeItem(productId: number): void {
    this.#cartItems.update(items =>
      items.filter(item => item.product.id !== productId)
    );
  }

  updateQuantity(productId: number, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity < 0) {
      return;
    }

    this.#cartItems.update(items => {
      const existingItem = items.find(
        item => item.product.id === productId
      );

      if (!existingItem) {
        return items;
      }

      if (quantity === 0) {
        return items.filter(item => item.product.id !== productId);
      }

      if (quantity > existingItem.product.stock) {
        return items;
      }

      return items.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      );
    });
  }

  getQuantity(productId: number): number {
    return (
      this.#cartItems().find(item => item.product.id === productId)
        ?.quantity ?? 0
    );
  }

  getAvailableStock(product: Product): number {
    return Math.max(product.stock - this.getQuantity(product.id), 0);
  }

  private loadCart(): void {
    try {
      const stored = localStorage.getItem(this.#storageKey);
      if (!stored) {
        return;
      }

      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        return;
      }

      const validItems = parsed.filter(item => this.isValidCartItem(item));
      
      if (validItems.length === parsed.length && validItems.length > 0) {
        this.#cartItems.set(validItems);
      }
    } catch {
      this.#cartItems.set([]);
    }
  }

  private persistCart(items: CartItem[]): void {
    try {
      localStorage.setItem(this.#storageKey, JSON.stringify(items));
    } catch {
      // Silent fail - application continues working
    }
  }

  private isValidProduct(product: Product): boolean {
    return (
      typeof product === 'object' &&
      product !== null &&
      Number.isInteger(product.id) &&
      product.id > 0 &&
      typeof product.name === 'string' &&
      product.name.trim().length > 0 &&
      Number.isFinite(product.price) &&
      product.price >= 0 &&
      Number.isInteger(product.stock) &&
      product.stock >= 0
    );
  }

  private isValidCartItem(value: unknown): value is CartItem {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const item = value as Record<string, unknown>;

    if (typeof item['product'] !== 'object' || item['product'] === null) {
      return false;
    }

    const product = item['product'] as Record<string, unknown>;

    const isProductValid =
      Number.isInteger(product['id']) &&
      (product['id'] as number) > 0 &&
      typeof product['name'] === 'string' &&
      (product['name'] as string).trim().length > 0 &&
      Number.isFinite(product['price']) &&
      (product['price'] as number) >= 0 &&
      Number.isInteger(product['stock']) &&
      (product['stock'] as number) >= 0;

    if (!isProductValid) {
      return false;
    }

    const quantity = item['quantity'];
    const stock = product['stock'] as number;

    return (
      Number.isInteger(quantity) &&
      (quantity as number) > 0 &&
      (quantity as number) <= stock
    );
  }
}
