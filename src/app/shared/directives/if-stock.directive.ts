import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { Product } from '../../core/models/product.model';

@Directive({
  selector: '[appIfStock]',
  standalone: true
})
export class IfStockDirective {
  private hasView = false;

  constructor(
    private readonly templateRef: TemplateRef<unknown>,
    private readonly viewContainer: ViewContainerRef
  ) {}

  @Input()
  set appIfStock(value: Product | number) {
    this.updateView(value);
  }

  private updateView(value: Product | number): void {
    const stock = typeof value === 'number' ? value : value.stock;

    if (stock > 0 && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
      return;
    }

    if (stock <= 0 && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
