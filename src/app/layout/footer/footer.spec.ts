import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Footer } from './footer';

/**
 * Unit tests para Footer.
 *
 * Verifica que el componente renderiza los tres enlaces institucionales
 * con íconos, texto verde y estructura accesible.
 *
 * Validates: Requirement 5.5
 */
describe('Footer', () => {
  let fixture: ComponentFixture<Footer>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  it('should render the footer element with role contentinfo', () => {
    // Given
    const footer = element.querySelector('footer');

    // Then
    expect(footer).toBeTruthy();
    expect(footer?.getAttribute('role')).toBe('contentinfo');
  });

  it('should render a nav element with aria-label', () => {
    // Given
    const nav = element.querySelector('nav');

    // Then
    expect(nav).toBeTruthy();
    expect(nav?.getAttribute('aria-label')).toBe('Enlaces institucionales');
  });

  it('should render exactly three footer links', () => {
    // Given
    const links = element.querySelectorAll('.footer__link');

    // Then
    expect(links.length).toBe(3);
  });

  it('should render "Política de tratamiento de datos" link with shield icon', () => {
    // Given
    const links = element.querySelectorAll('.footer__link');
    const firstLink = links[0];

    // Then
    expect(firstLink.textContent?.trim()).toBe('Política de tratamiento de datos');
    expect(firstLink.querySelector('i')?.classList.contains('pi-shield')).toBe(true);
    expect(firstLink.getAttribute('href')).toBe('/politica-datos');
  });

  it('should render "Términos y condiciones de uso" link with file icon', () => {
    // Given
    const links = element.querySelectorAll('.footer__link');
    const secondLink = links[1];

    // Then
    expect(secondLink.textContent?.trim()).toBe('Términos y condiciones de uso');
    expect(secondLink.querySelector('i')?.classList.contains('pi-file')).toBe(true);
    expect(secondLink.getAttribute('href')).toBe('/terminos-condiciones');
  });

  it('should render "Centro de ayuda" link with question-circle icon', () => {
    // Given
    const links = element.querySelectorAll('.footer__link');
    const thirdLink = links[2];

    // Then
    expect(thirdLink.textContent?.trim()).toBe('Centro de ayuda');
    expect(thirdLink.querySelector('i')?.classList.contains('pi-question-circle')).toBe(true);
    expect(thirdLink.getAttribute('href')).toBe('/centro-ayuda');
  });

  it('should have aria-hidden on all icons', () => {
    // Given
    const icons = element.querySelectorAll('.footer__link i');

    // Then
    icons.forEach((icon) => {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('should have aria-label on all links', () => {
    // Given
    const links = element.querySelectorAll('.footer__link');
    const expectedLabels = [
      'Política de tratamiento de datos',
      'Términos y condiciones de uso',
      'Centro de ayuda',
    ];

    // Then
    links.forEach((link, index) => {
      expect(link.getAttribute('aria-label')).toBe(expectedLabels[index]);
    });
  });

  it('should render links inside a list structure', () => {
    // Given
    const ul = element.querySelector('.footer__list');
    const items = element.querySelectorAll('.footer__item');

    // Then
    expect(ul).toBeTruthy();
    expect(items.length).toBe(3);
  });
});
