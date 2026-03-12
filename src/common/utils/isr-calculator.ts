import { ISR_TARIFFS_2026, SUBSIDIO_EMPLEO_2026 } from '@common/constants/fiscal.constants';

export interface ISRCalculationResult {
  baseTarifa: number;
  limiteInferior: number;
  limiteSuperior: number;
  excedente: number;
  cuotaFija: number;
  porcentajeExcedente: number;
  isrMarginal: number;
  isrBruto: number;
  subsidio: number;
  isrNeto: number;
  tasaEfectiva: number; // Porcentaje
}

/**
 * Calcula el ISR mensual para una persona física
 * @param ingresoMensual Ingreso mensual bruto en MXN
 * @returns Objeto con desglose completo del cálculo
 */
export function calculateISR(ingresoMensual: number): ISRCalculationResult {
  if (ingresoMensual <= 0) {
    throw new Error('El ingreso debe ser mayor a 0');
  }

  // 1. Encontrar la tarifa aplicable
  const tarifa = ISR_TARIFFS_2026.find(
    (t) => ingresoMensual >= t.liMin && ingresoMensual <= t.liMax,
  );

  if (!tarifa) {
    throw new Error('No se encontró tarifa aplicable');
  }

  // 2. Calcular el excedente sobre el límite inferior
  const excedente = ingresoMensual - tarifa.liMin;

  // 3. Calcular ISR marginal (excedente x porcentaje)
  const isrMarginal = excedente * (tarifa.porcentajeExcedente / 100);

  // 4. Calcular ISR bruto (marginal + cuota fija)
  const isrBruto = isrMarginal + tarifa.cuotaFija;

  // 5. Calcular subsidio al empleo (si aplica)
  let subsidio = 0;
  if (ingresoMensual <= 7382.33) {
    // Art. 96 LISR - Subsidio máximo para salarios bajos
    subsidio = Math.min(isrBruto, 407.02);
  }

  // 6. Calcular ISR neto (no puede ser negativo)
  const isrNeto = Math.max(0, isrBruto - subsidio);

  // 7. Calcular tasa efectiva
  const tasaEfectiva = (isrNeto / ingresoMensual) * 100;

  return {
    baseTarifa: ingresoMensual,
    limiteInferior: tarifa.liMin,
    limiteSuperior: tarifa.liMax,
    excedente,
    cuotaFija: tarifa.cuotaFija,
    porcentajeExcedente: tarifa.porcentajeExcedente,
    isrMarginal,
    isrBruto,
    subsidio,
    isrNeto,
    tasaEfectiva: Math.round(tasaEfectiva * 100) / 100,
  };
}

/**
 * Calcula ISR anual (12 meses)
 * @param ingresoMensual Ingreso mensual bruto
 * @returns ISR anual
 */
export function calculateISRAnual(ingresoMensual: number): number {
  const resultadoMensual = calculateISR(ingresoMensual);
  return resultadoMensual.isrNeto * 12;
}

/**
 * Determina si un ingreso está exento de ISR
 * Conforme al Artículo 93, fracción I de la LISR
 * @param ingresoMensual Ingreso mensual
 * @returns true si está exento
 */
export function isExemptFromISR(ingresoMensual: number): boolean {
  // Salario mínimo aproximado para 2026 (aproximadamente $20,736.30 mensuales)
  const SALARIO_MINIMO_2026 = 20736.3;
  return ingresoMensual <= SALARIO_MINIMO_2026;
}

/**
 * Formatea un número como moneda MXN
 * @param value Número a formatear
 * @returns String formateado como moneda
 */
export function formatMXN(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Crea un desglose legible del cálculo ISR
 * @param result Resultado de calculateISR
 * @returns String con desglose formateado
 */
export function getISRBreakdown(result: ISRCalculationResult): string {
  return `
CÁLCULO ISR 2026
===============

Base gravable:        ${formatMXN(result.baseTarifa)}
Límite inferior:      ${formatMXN(result.limiteInferior)}
Excedente:            ${formatMXN(result.excedente)}

ISR Marginal:         ${formatMXN(result.isrMarginal)}
Cuota Fija:           ${formatMXN(result.cuotaFija)}
ISR Bruto:            ${formatMXN(result.isrBruto)}

Subsidio al empleo:   ${formatMXN(result.subsidio)}
ISR Neto a pagar:     ${formatMXN(result.isrNeto)}

Tasa Efectiva:        ${result.tasaEfectiva}%
  `.trim();
}

export default {
  calculateISR,
  calculateISRAnual,
  isExemptFromISR,
  formatMXN,
  getISRBreakdown,
};
