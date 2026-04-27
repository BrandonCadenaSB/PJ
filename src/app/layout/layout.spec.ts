import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, input, output } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Layout } from './layout';
import { Header } from './header/header';
import { Sidebar } from './sidebar/sidebar';
import { Footer } from './footer/footer';

/**
 * Unit tests para Layout.
 *
 * Verifica: renderizado de Header, Sidebar, Footer y router-outlet,
 * estado del sidebar colapsado, y estilos del área de contenido.
 *
 * Validates: Requirements 5.1, 5.7
 */

/** Stub del componente Header para aislamiento en tests. */
@Component({
  selector: 'app-header',
  standalone: true,
  template: '<div class="mock-header">Header</div>',
})
class MockHeader {}

/** Stub del componente Sidebar para aislamiento en tests. */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  template: '<div class="mock-sidebar">Sidebar</div>',
})
class MockSidebar {
  readonly collapsed = input(false);
  readonly collapsedChange = output<boolean>();
}

/** Stub del componente Footer para aislamiento en tests. */
@Component({
  selector: 'app-footer',
  standalone: true,
  template: '<div class="mock-footer">Footer</div>',
})
class MockFooter {}

describe('Layout', () => {
  let fixture: ComponentFixture<Layout>;
  let component: Layout;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Layout],
    })
      .overrideComponent(Layout, {
        remove: { imports: [Header, Sidebar, Footer] },
        add: { imports: [MockHeader, MockSidebar, MockFooter, RouterOutlet] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Layout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the layout component', () => {
    // Then
    expect(component).toBeTruthy();
  });

  it('should render the header component', () => {
    // Given
    const header = fixture.nativeElement.querySelector('app-header');

    // Then
    expect(header).toBeTruthy();
  });

  it('should render the sidebar component', () => {
    // Given
    const sidebar = fixture.nativeElement.querySelector('app-sidebar');

    // Then
    expect(sidebar).toBeTruthy();
  });

  it('should render the footer component', () => {
    // Given
    const footer = fixture.nativeElement.querySelector('app-footer');

    // Then
    expect(footer).toBeTruthy();
  });

  it('should render the router-outlet for dynamic content', () => {
    // Given
    const routerOutlet = fixture.nativeElement.querySelector('router-outlet');

    // Then
    expect(routerOutlet).toBeTruthy();
  });

  it('should have the layout wrapper element', () => {
    // Given
    const layout = fixture.nativeElement.querySelector('.layout');

    // Then
    expect(layout).toBeTruthy();
  });

  it('should have the layout body container', () => {
    // Given
    const body = fixture.nativeElement.querySelector('.layout__body');

    // Then
    expect(body).toBeTruthy();
  });

  it('should have the content area with layout__content class', () => {
    // Given
    const content = fixture.nativeElement.querySelector('.layout__content');

    // Then
    expect(content).toBeTruthy();
  });

  it('should render router-outlet inside the content area', () => {
    // Given
    const content = fixture.nativeElement.querySelector('.layout__content');
    const routerOutlet = content.querySelector('router-outlet');

    // Then
    expect(routerOutlet).toBeTruthy();
  });

  it('should initialize sidebarCollapsed as false', () => {
    // Then
    expect((component as any).sidebarCollapsed()).toBe(false);
  });

  it('should update sidebarCollapsed when onSidebarCollapsedChange is called', () => {
    // When
    (component as any).onSidebarCollapsedChange(true);

    // Then
    expect((component as any).sidebarCollapsed()).toBe(true);
  });

  it('should toggle sidebarCollapsed back to false', () => {
    // Given
    (component as any).onSidebarCollapsedChange(true);

    // When
    (component as any).onSidebarCollapsedChange(false);

    // Then
    expect((component as any).sidebarCollapsed()).toBe(false);
  });
});
