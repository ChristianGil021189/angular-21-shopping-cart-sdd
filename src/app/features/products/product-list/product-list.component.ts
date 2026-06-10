import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../core/models/product.model';
import { CartItem } from '../../../core/models/cart-item.model';
import { IfStockDirective } from '../../../shared/directives/if-stock.directive';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CurrencyPipe, IfStockDirective],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent {
  readonly cartService = inject(CartService);

  readonly products: readonly Product[] = [
    {
      id: 1,
      name: 'Teclado mecánico',
      price: 250000,
      stock: 4
    },
    {
      id: 2,
      name: 'Mouse inalámbrico',
      price: 120000,
      stock: 6
    },
    {
      id: 3,
      name: 'Monitor 24 pulgadas',
      price: 850000,
      stock: 2
    },
    {
      id: 4,
      name: 'Cámara web',
      price: 180000,
      stock: 0
    }
  ];

  addItem(product: Product): void {
    this.cartService.addItem(product);
  }

  increaseQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.product.id, item.quantity + 1);
  }

  decreaseQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.product.id, item.quantity - 1);
  }

  removeItem(productId: number): void {
    this.cartService.removeItem(productId);
  }

  getQuantity(productId: number): number {
    return this.cartService.getQuantity(productId);
  }

  getAvailableStock(product: Product): number {
    return this.cartService.getAvailableStock(product);
  }
}
