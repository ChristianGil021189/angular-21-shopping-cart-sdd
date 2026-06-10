import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { Product } from '../models/product.model';

describe('CartService', () => {
  let service: CartService;
  const storageKey = 'shopping-cart-items';

  const mockProduct1: Product = {
    id: 1,
    name: 'Test Product 1',
    price: 100,
    stock: 5
  };

  const mockProduct2: Product = {
    id: 2,
    name: 'Test Product 2',
    price: 200,
    stock: 3
  };

  const mockProductNoStock: Product = {
    id: 3,
    name: 'No Stock Product',
    price: 50,
    stock: 0
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with empty cart when no data in localStorage', () => {
    expect(service.cartItems()).toEqual([]);
    expect(service.totalItems()).toBe(0);
    expect(service.totalPrice()).toBe(0);
  });

  it('should load valid cart from localStorage', () => {
    const validCart = [
      { product: mockProduct1, quantity: 2 }
    ];
    localStorage.setItem(storageKey, JSON.stringify(validCart));

    TestBed.resetTestingModule();
    const newService = TestBed.inject(CartService);
    
    expect(newService.cartItems()).toEqual(validCart);
    expect(newService.totalItems()).toBe(2);
  });

  it('should start with empty cart when localStorage has invalid JSON', () => {
    localStorage.setItem(storageKey, 'invalid json {]');

    const newService = TestBed.inject(CartService);
    expect(newService.cartItems()).toEqual([]);
  });

  it('should start with empty cart when localStorage has invalid structure', () => {
    const invalidData = [
      { product: { id: 'not-a-number', name: '', price: -10, stock: 'invalid' }, quantity: -1 }
    ];
    localStorage.setItem(storageKey, JSON.stringify(invalidData));

    const newService = TestBed.inject(CartService);
    expect(newService.cartItems()).toEqual([]);
  });

  it('should add new product with quantity 1', () => {
    service.addItem(mockProduct1);

    const items = service.cartItems();
    expect(items.length).toBe(1);
    expect(items[0].product).toEqual(mockProduct1);
    expect(items[0].quantity).toBe(1);
  });

  it('should increment quantity of existing product', () => {
    service.addItem(mockProduct1);
    service.addItem(mockProduct1);

    const items = service.cartItems();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(2);
  });

  it('should not add product with zero stock', () => {
    service.addItem(mockProductNoStock);

    expect(service.cartItems()).toEqual([]);
  });

  it('should not allow quantity to exceed stock', () => {
    const limitedProduct: Product = {
      id: 4,
      name: 'Limited',
      price: 100,
      stock: 2
    };

    service.addItem(limitedProduct);
    service.addItem(limitedProduct);
    service.addItem(limitedProduct); // This should be rejected

    const items = service.cartItems();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(2);
  });

  it('should remove product by id', () => {
    service.addItem(mockProduct1);
    service.addItem(mockProduct2);

    service.removeItem(mockProduct1.id);

    const items = service.cartItems();
    expect(items.length).toBe(1);
    expect(items[0].product).toEqual(mockProduct2);
  });

  it('should not fail when removing non-existent product', () => {
    service.addItem(mockProduct1);

    expect(() => service.removeItem(999)).not.toThrow();
    expect(service.cartItems().length).toBe(1);
  });

  it('should update quantity to valid value', () => {
    service.addItem(mockProduct1);

    service.updateQuantity(mockProduct1.id, 3);

    const items = service.cartItems();
    expect(items[0].quantity).toBe(3);
  });

  it('should remove product when quantity is updated to zero', () => {
    service.addItem(mockProduct1);

    service.updateQuantity(mockProduct1.id, 0);

    expect(service.cartItems()).toEqual([]);
  });

  it('should reject negative quantities', () => {
    service.addItem(mockProduct1);

    service.updateQuantity(mockProduct1.id, -1);

    expect(service.cartItems()[0].quantity).toBe(1);
  });

  it('should reject decimal quantities', () => {
    service.addItem(mockProduct1);

    service.updateQuantity(mockProduct1.id, 2.5);

    expect(service.cartItems()[0].quantity).toBe(1);
  });

  it('should reject quantities exceeding stock', () => {
    service.addItem(mockProduct1);

    service.updateQuantity(mockProduct1.id, mockProduct1.stock + 1);

    expect(service.cartItems()[0].quantity).toBe(1);
  });

  it('should create new array on update', () => {
    service.addItem(mockProduct1);
    const firstReference = service.cartItems();

    service.addItem(mockProduct2);
    const secondReference = service.cartItems();

    expect(firstReference).not.toBe(secondReference);
  });

  it('should create new CartItem object when quantity changes', () => {
    service.addItem(mockProduct1);
    const firstItem = service.cartItems()[0];

    service.updateQuantity(mockProduct1.id, 2);
    const secondItem = service.cartItems()[0];

    expect(firstItem).not.toBe(secondItem);
    expect(firstItem.quantity).toBe(1);
    expect(secondItem.quantity).toBe(2);
  });

  it('should calculate totalItems correctly', () => {
    service.addItem(mockProduct1);
    service.addItem(mockProduct1);
    service.addItem(mockProduct2);

    expect(service.totalItems()).toBe(3);
  });

  it('should calculate totalPrice correctly', () => {
    service.addItem(mockProduct1); // 100 x 1 = 100
    service.addItem(mockProduct1); // 100 x 2 = 200
    service.addItem(mockProduct2); // 200 x 1 = 200

    expect(service.totalPrice()).toBe(400);
  });

  it('should persist cart to localStorage', async () => {
    service.addItem(mockProduct1);

    // Wait for effect to run
    await new Promise(resolve => setTimeout(resolve, 100));

    const stored = localStorage.getItem(storageKey);
    expect(stored).toBeTruthy();
    
    const parsed = JSON.parse(stored!);
    expect(parsed.length).toBe(1);
    expect(parsed[0].product.id).toBe(mockProduct1.id);
    expect(parsed[0].quantity).toBe(1);
  });

  it('should provide getQuantity method', () => {
    service.addItem(mockProduct1);
    service.addItem(mockProduct1);

    expect(service.getQuantity(mockProduct1.id)).toBe(2);
    expect(service.getQuantity(999)).toBe(0);
  });

  it('should provide getAvailableStock method', () => {
    service.addItem(mockProduct1); // stock: 5, quantity: 1

    expect(service.getAvailableStock(mockProduct1)).toBe(4);
  });
});
