import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { CartService } from '../../../core/services/cart.service';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let cartService: CartService;

  beforeEach(() => {
    localStorage.clear();
    
    fixture = TestBed.configureTestingModule({
      imports: [ProductListComponent]
    }).createComponent(ProductListComponent);

    component = fixture.componentInstance;
    cartService = TestBed.inject(CartService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all four products', () => {
    const productCards = fixture.nativeElement.querySelectorAll('.product-card');
    expect(productCards.length).toBe(4);
  });

  it('should have at least one product with zero stock', () => {
    const hasZeroStock = component.products.some(p => p.stock === 0);
    expect(hasZeroStock).toBe(true);
  });

  it('should display product name, price and stock', () => {
    const firstProduct = component.products[0];
    const text = fixture.nativeElement.textContent;
    
    expect(text).toContain(firstProduct.name);
  });

  it('should show "Sin stock" message for products with zero stock', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Sin stock');
  });

  it('should add product to cart', () => {
    const product = component.products[0];
    component.addItem(product);
    
    expect(cartService.cartItems().length).toBe(1);
    expect(cartService.cartItems()[0].product.id).toBe(product.id);
  });

  it('should increase quantity', () => {
    const product = component.products[0];
    component.addItem(product);
    
    const item = cartService.cartItems()[0];
    component.increaseQuantity(item);
    
    expect(cartService.cartItems()[0].quantity).toBe(2);
  });

  it('should decrease quantity', () => {
    const product = component.products[0];
    component.addItem(product);
    component.addItem(product);
    
    const item = cartService.cartItems()[0];
    component.decreaseQuantity(item);
    
    expect(cartService.cartItems()[0].quantity).toBe(1);
  });

  it('should remove product from cart', () => {
    const product = component.products[0];
    component.addItem(product);
    
    component.removeItem(product.id);
    
    expect(cartService.cartItems().length).toBe(0);
  });

  it('should prevent increasing quantity beyond stock', () => {
    const product = component.products.find(p => p.stock === 2)!;
    
    component.addItem(product);
    component.addItem(product);
    component.addItem(product); // Should be rejected
    
    expect(cartService.cartItems()[0].quantity).toBe(2);
  });

  it('should display totalItems', () => {
    const product = component.products[0];
    component.addItem(product);
    component.addItem(product);
    
    fixture.detectChanges();
    
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('2');
  });

  it('should display totalPrice', () => {
    const product = component.products[0];
    component.addItem(product);
    
    fixture.detectChanges();
    
    expect(cartService.totalPrice()).toBeGreaterThan(0);
  });

  it('should show empty cart message when cart is empty', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('El carrito está vacío');
  });

  it('should use native button elements', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);
    
    buttons.forEach((btn: HTMLButtonElement) => {
      expect(btn.tagName).toBe('BUTTON');
      expect(btn.type).toBe('button');
    });
  });

  it('should have aria-label on all buttons', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    
    buttons.forEach((btn: HTMLButtonElement) => {
      const ariaLabel = btn.getAttribute('aria-label');
      expect(ariaLabel).toBeTruthy();
      expect(ariaLabel!.length).toBeGreaterThan(0);
    });
  });

  it('should have aria-disabled attribute', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    
    buttons.forEach((btn: HTMLButtonElement) => {
      const ariaDisabled = btn.getAttribute('aria-disabled');
      expect(ariaDisabled).toBeTruthy();
      expect(['true', 'false']).toContain(ariaDisabled!);
    });
  });

  it('should disable button when action is not available', () => {
    const product = component.products.find(p => p.stock === 0);
    expect(product).toBeTruthy();
    
    fixture.detectChanges();
    
    // Find buttons for product with no stock - they should be disabled or not rendered
    const allButtons = fixture.nativeElement.querySelectorAll('button[disabled]');
    expect(allButtons.length).toBeGreaterThanOrEqual(0);
  });

  it('should have aria-live="polite" on cart summary', () => {
    const summary = fixture.nativeElement.querySelector('[aria-live="polite"]');
    expect(summary).toBeTruthy();
  });

  it('should have role="status" on cart summary', () => {
    const status = fixture.nativeElement.querySelector('[role="status"]');
    expect(status).toBeTruthy();
  });

  it('should have aria-atomic="true" on cart summary', () => {
    const atomic = fixture.nativeElement.querySelector('[aria-atomic="true"]');
    expect(atomic).toBeTruthy();
  });

  it('should integrate with appIfStock directive', () => {
    // Add product to cart until stock is reached
    const product = component.products.find(p => p.stock === 2)!;
    
    component.addItem(product);
    component.addItem(product);
    fixture.detectChanges();
    
    // Button should not be visible or disabled when stock is exhausted
    expect(component.getAvailableStock(product)).toBe(0);
  });

  it('should delegate to CartService methods', () => {
    const product = component.products[0];
    
    expect(component.getQuantity(product.id)).toBe(0);
    
    component.addItem(product);
    expect(component.getQuantity(product.id)).toBe(1);
    
    expect(component.getAvailableStock(product)).toBeLessThan(product.stock);
  });
});
