/**
 * Utilidades de formateo y parseo de valores monetarios en formato COP.
 *
 * Formato: "$1.250.000" (sin decimales, separador de miles con punto, prefijo "$").
 * Cero: "$0".
 * Negativos: "-$500.000".
 *
 * La propiedad de ida y vuelta se cumple para todo entero:
 *   parseCurrency(formatCurrency(n)) === n
 */

/**
 * Convierte un número entero a formato COP.
 *
 * @param value - Valor numérico entero a formatear.
 * @returns Cadena formateada con prefijo "$", separador de miles "." y sin decimales.
 *
 * @example
 * formatCurrency(1250000)  // "$1.250.000"
 * formatCurrency(0)        // "$0"
 * formatCurrency(-500000)  // "-$500.000"
 */
export function formatCurrency(value: number): string {
  const isNegative = value < 0;
  const absoluteValue = Math.abs(value);
  const formatted = absoluteValue.toLocaleString('de-DE', {
    maximumFractionDigits: 0,
    useGrouping: true,
  });

  return isNegative ? `-$${formatted}` : `$${formatted}`;
}

/**
 * Parsea una cadena en formato COP de vuelta a número entero.
 *
 * @param formatted - Cadena en formato COP (e.g. "$1.250.000", "-$500.000", "$0").
 * @returns Valor numérico entero correspondiente.
 *
 * @example
 * parseCurrency("$1.250.000")  // 1250000
 * parseCurrency("$0")          // 0
 * parseCurrency("-$500.000")   // -500000
 */
export function parseCurrency(formatted: string): number {
  const cleaned = formatted.replace(/\$/g, '').replace(/\./g, '');
  return Number(cleaned);
}
