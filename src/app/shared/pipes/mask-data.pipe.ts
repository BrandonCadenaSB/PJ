import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe que enmascara datos sensibles.
 *
 * Muestra solo los últimos N caracteres (default 4),
 * reemplazando el resto con asteriscos.
 *
 * @example
 * {{ '123456789012' | maskData }}     → "********9012"
 * {{ '123456789012' | maskData:6 }}   → "******789012"
 * {{ '1234' | maskData }}             → "1234"
 * {{ 'AB' | maskData }}               → "AB"
 */
@Pipe({ name: 'maskData', standalone: true })
export class MaskDataPipe implements PipeTransform {
  /**
   * Transforma una cadena enmascarando todo excepto los últimos caracteres visibles.
   *
   * @param value - Cadena de texto a enmascarar.
   * @param visibleChars - Cantidad de caracteres visibles al final (default 4).
   * @returns Cadena enmascarada con asteriscos y los últimos N caracteres visibles.
   */
  transform(value: string, visibleChars: number = 4): string {
    if (!value || value.length <= visibleChars) {
      return value;
    }

    const maskedLength = value.length - visibleChars;
    const maskedPart = '*'.repeat(maskedLength);
    const visiblePart = value.slice(-visibleChars);

    return maskedPart + visiblePart;
  }
}
