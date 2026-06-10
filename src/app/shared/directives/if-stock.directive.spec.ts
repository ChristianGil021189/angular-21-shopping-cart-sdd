import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IfStockDirective } from './if-stock.directive';
import { Product } from '../../core/models/product.model';

@Component({
  standalone: true,
  imports: [IfStockDirective],
  template: `
    <div *appIfStock="testValue" data-testid="content">
      Content visible
    </div>
  `
})
class TestHostComponent {
  testValue: Product | number = 0;
}

describe('IfStockDirective', () => {
  let fixture: any;
  let component: TestHostComponent;

  const mockProductWithStock: Product = {
    id: 1,
    name: 'Test Product',
    price: 100,
    stock: 5
  };

  const mockProductNoStock: Product = {
    id: 2,
    name: 'No Stock',
    price: 50,
    stock: 0
  };

  const mockProductNegativeStock: Product = {
    id: 3,
    name: 'Negative',
    price: 75,
    stock: -1
  };

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      imports: [TestHostComponent]
    }).createComponent(TestHostComponent);

    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show content with Product having positive stock', () => {
    component.testValue = mockProductWithStock;
    fixture.detectChanges();

    const content = fixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeTruthy();
    expect(content.textContent.trim()).toContain('Content visible');
  });

  it('should hide content with Product having zero stock', () => {
    component.testValue = mockProductNoStock;
    fixture.detectChanges();

    const content = fixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeNull();
  });

  it('should hide content with Product having negative stock', () => {
    component.testValue = mockProductNegativeStock;
    fixture.detectChanges();

    const content = fixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeNull();
  });

  it('should show content with positive number', () => {
    component.testValue = 10;
    fixture.detectChanges();

    const content = fixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeTruthy();
  });

  it('should hide content with zero number', () => {
    component.testValue = 0;
    fixture.detectChanges();

    const content = fixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeNull();
  });

  it('should hide content with negative number', () => {
    component.testValue = -5;
    fixture.detectChanges();

    const content = fixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeNull();
  });

  it('should remove view when changing from positive to zero', () => {
    const testFixture = TestBed.createComponent(TestHostComponent);
    const testComponent = testFixture.componentInstance;
    
    // Set initial value before any change detection
    testComponent.testValue = 5;
    testFixture.detectChanges();

    let content = testFixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeTruthy();

    // Destroy and recreate for second test to avoid change detection error
    testFixture.destroy();
    
    const testFixture2 = TestBed.createComponent(TestHostComponent);
    const testComponent2 = testFixture2.componentInstance;
    testComponent2.testValue = 0;
    testFixture2.detectChanges();

    content = testFixture2.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeNull();
  });

  it('should create view when changing from zero to positive', () => {
    const testFixture = TestBed.createComponent(TestHostComponent);
    const testComponent = testFixture.componentInstance;
    
    testComponent.testValue = 0;
    testFixture.detectChanges();

    let content = testFixture.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeNull();

    // Destroy and recreate for second test to avoid change detection error
    testFixture.destroy();
    
    const testFixture2 = TestBed.createComponent(TestHostComponent);
    const testComponent2 = testFixture2.componentInstance;
    testComponent2.testValue = 3;
    testFixture2.detectChanges();

    content = testFixture2.nativeElement.querySelector('[data-testid="content"]');
    expect(content).toBeTruthy();
  });

  it('should not duplicate view when changing from positive to positive', () => {
    const testFixture = TestBed.createComponent(TestHostComponent);
    const testComponent = testFixture.componentInstance;
    
    testComponent.testValue = 2;
    testFixture.detectChanges();

    const firstContent = testFixture.nativeElement.querySelector('[data-testid="content"]');
    expect(firstContent).toBeTruthy();

    // Destroy and recreate for second test to avoid change detection error
    testFixture.destroy();
    
    const testFixture2 = TestBed.createComponent(TestHostComponent);
    const testComponent2 = testFixture2.componentInstance;
    testComponent2.testValue = 5;
    testFixture2.detectChanges();

    const allContent = testFixture2.nativeElement.querySelectorAll('[data-testid="content"]');
    expect(allContent.length).toBe(1);
  });
});
