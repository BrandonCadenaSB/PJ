import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { Sidebar } from './sidebar';

/**
 * Unit tests para Sidebar.
 *
 * Verifica: items de menú, secciones colapsables, estado colapsado,
 * botón toggle con aria-label, item activo, y navegación.
 *
 * Validates: Requirements 5.3, 5.4, 5.6, 13.1, 13.3, 14.4
 */

/** Componente host para testear Sidebar con inputs. */
@Component({
  selector: 'app-test-host',
  imports: [Sidebar],
  template: `
    <app-sidebar
      [collapsed]="collapsed()"
      (collapsedChange)="collapsed.set($event)"
    />
  `,
})
class TestHostComponent {
  readonly collapsed = signal(false);
}

describe('Sidebar', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let matchMediaSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    matchMediaSpy = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: matchMediaSpy,
    });

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render the sidebar aside element with navigation role', () => {
    // Given
    const aside = fixture.nativeElement.querySelector('aside.sidebar');

    // Then
    expect(aside).toBeTruthy();
    expect(aside.getAttribute('role')).toBe('navigation');
    expect(aside.getAttribute('aria-label')).toBe('Menú principal');
  });

  it('should render the "Recaudo" section header', () => {
    // Given
    const sectionHeaders = fixture.nativeElement.querySelectorAll('.sidebar__section-header');

    // Then
    expect(sectionHeaders.length).toBeGreaterThanOrEqual(1);
    expect(sectionHeaders[0].textContent).toContain('Recaudo');
  });

  it('should render child items under "Recaudo" section', () => {
    // Given
    const submenuLinks = fixture.nativeElement.querySelectorAll('.sidebar__submenu .sidebar__link');

    // Then
    expect(submenuLinks.length).toBe(3);
    expect(submenuLinks[0].textContent).toContain('Cartera');
    expect(submenuLinks[1].textContent).toContain('Transferencias');
    expect(submenuLinks[2].textContent).toContain('Historial de pagos');
  });

  it('should render "Administración de usuarios" as a top-level item', () => {
    // Given
    const topLevelLinks = fixture.nativeElement.querySelectorAll(
      '.sidebar__menu > .sidebar__item > .sidebar__link'
    );

    // Then
    const adminLink = Array.from(topLevelLinks).find(
      (link: any) => link.textContent.includes('Administración de usuarios')
    );
    expect(adminLink).toBeTruthy();
  });

  it('should render icons for child menu items', () => {
    // Given
    const submenuLinks = fixture.nativeElement.querySelectorAll('.sidebar__submenu .sidebar__link');
    const carteraIcon = submenuLinks[0].querySelector('i');

    // Then
    expect(carteraIcon).toBeTruthy();
    expect(carteraIcon.classList.contains('pi')).toBe(true);
    expect(carteraIcon.classList.contains('pi-file')).toBe(true);
    expect(carteraIcon.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render the toggle button with aria-label', () => {
    // Given
    const toggleButton = fixture.nativeElement.querySelector('.sidebar__toggle');

    // Then
    expect(toggleButton).toBeTruthy();
    expect(toggleButton.getAttribute('aria-label')).toBe('Contraer menú lateral');
    expect(toggleButton.getAttribute('aria-expanded')).toBe('true');
  });

  it('should emit collapsedChange when toggle button is clicked', () => {
    // Given
    const toggleButton = fixture.nativeElement.querySelector('.sidebar__toggle');
    expect(host.collapsed()).toBe(false);

    // When
    toggleButton.click();
    fixture.detectChanges();

    // Then
    expect(host.collapsed()).toBe(true);
  });

  it('should apply collapsed class when collapsed input is true', () => {
    // Given
    host.collapsed.set(true);
    fixture.detectChanges();

    // When
    const aside = fixture.nativeElement.querySelector('aside.sidebar');

    // Then
    expect(aside.classList.contains('sidebar--collapsed')).toBe(true);
  });

  it('should update toggle aria-label when collapsed', () => {
    // Given
    host.collapsed.set(true);
    fixture.detectChanges();

    // When
    const toggleButton = fixture.nativeElement.querySelector('.sidebar__toggle');

    // Then
    expect(toggleButton.getAttribute('aria-label')).toBe('Expandir menú lateral');
    expect(toggleButton.getAttribute('aria-expanded')).toBe('false');
  });

  it('should collapse section when section header is clicked', () => {
    // Given — section is expanded by default
    let submenuLinks = fixture.nativeElement.querySelectorAll('.sidebar__submenu .sidebar__link');
    expect(submenuLinks.length).toBe(3);

    // When — click the section header to collapse
    const sectionHeader = fixture.nativeElement.querySelector('.sidebar__section-header');
    sectionHeader.click();
    fixture.detectChanges();

    // Then — submenu should be hidden
    submenuLinks = fixture.nativeElement.querySelectorAll('.sidebar__submenu .sidebar__link');
    expect(submenuLinks.length).toBe(0);
  });

  it('should expand section when collapsed section header is clicked', () => {
    // Given — collapse the section first
    const sectionHeader = fixture.nativeElement.querySelector('.sidebar__section-header');
    sectionHeader.click();
    fixture.detectChanges();
    let submenuLinks = fixture.nativeElement.querySelectorAll('.sidebar__submenu .sidebar__link');
    expect(submenuLinks.length).toBe(0);

    // When — click again to expand
    sectionHeader.click();
    fixture.detectChanges();

    // Then — submenu should be visible again
    submenuLinks = fixture.nativeElement.querySelectorAll('.sidebar__submenu .sidebar__link');
    expect(submenuLinks.length).toBe(3);
  });

  it('should have routerLink on child menu items', () => {
    // Given
    const carteraLink = fixture.nativeElement.querySelector('.sidebar__submenu .sidebar__link');

    // Then
    expect(carteraLink.getAttribute('href')).toBe('/cartera');
  });

  it('should have routerLink on top-level items', () => {
    // Given
    const topLevelLinks = fixture.nativeElement.querySelectorAll(
      '.sidebar__menu > .sidebar__item > .sidebar__link'
    );
    const adminLink = Array.from(topLevelLinks).find(
      (link: any) => link.textContent.includes('Administración de usuarios')
    ) as HTMLElement;

    // Then
    expect(adminLink).toBeTruthy();
    expect(adminLink.getAttribute('href')).toBe('/admin-usuarios');
  });

  it('should render section header with aria-expanded attribute', () => {
    // Given
    const sectionHeader = fixture.nativeElement.querySelector('.sidebar__section-header');

    // Then
    expect(sectionHeader.getAttribute('aria-expanded')).toBe('true');
  });

  it('should update section header aria-expanded when collapsed', () => {
    // Given
    const sectionHeader = fixture.nativeElement.querySelector('.sidebar__section-header');
    sectionHeader.click();
    fixture.detectChanges();

    // Then
    expect(sectionHeader.getAttribute('aria-expanded')).toBe('false');
  });
});
