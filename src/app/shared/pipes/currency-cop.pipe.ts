import { Pipe, PipeTransform } from '@angular/core';

import { formatCurrency } from '../utils/currency-formatter';

/**
 * Pipe que formatea valores numéricos a formato COP.
 *
 * Delega la lógica al utilitario currency-formatter.ts.
 *
 * @example
 * {{ 1250000 | currencyCop }}  → "1.250.000"
 * {{ 0 | currencyCop }}        → "0"
 * {{ -500000 | currencyCop }}  → "-500.000"
 */
@Pipe({ name: 'currencyCop', standalone: true })
export class CurrencyCopPipe implements PipeTransform {
  /**
   * Transforma un valor numérico a formato COP.
   *
   * @param value - Valor numérico entero a formatear.
   * @returns Cadena formateada en formato COP.
   */
  transform(value: number): string {
    return formatCurrency(value);
  }
}
