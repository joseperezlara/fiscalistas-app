/**
 * CONSTANTES FISCALES MEXICANAS 2026
 * Fuente: RMF 2026, LISR, CFF
 */

// ============================================================
// ISR TARIFFS 2026 (ANEXO 8 RMF - ARTÍCULO 96 LISR)
// Tarifas mensuales de Personas Físicas
// ============================================================
export const ISR_TARIFFS_2026 = [
  { liMin: 0.01, liMax: 746.04, cuotaFija: 0.0, porcentajeExcedente: 1.92 },
  { liMin: 746.05, liMax: 6332.05, cuotaFija: 14.32, porcentajeExcedente: 6.4 },
  { liMin: 6332.06, liMax: 11128.01, cuotaFija: 371.83, porcentajeExcedente: 10.88 },
  { liMin: 11128.02, liMax: 12935.82, cuotaFija: 893.63, porcentajeExcedente: 16.0 },
  { liMin: 12935.83, liMax: 15487.71, cuotaFija: 1182.88, porcentajeExcedente: 17.92 },
  { liMin: 15487.72, liMax: 31236.49, cuotaFija: 1640.18, porcentajeExcedente: 21.36 },
  { liMin: 31236.5, liMax: 49233.0, cuotaFija: 5004.12, porcentajeExcedente: 23.52 },
  { liMin: 49233.01, liMax: 93993.9, cuotaFija: 9236.89, porcentajeExcedente: 30.0 },
  { liMin: 93993.91, liMax: 125325.2, cuotaFija: 22665.17, porcentajeExcedente: 32.0 },
  { liMin: 125325.21, liMax: 375975.61, cuotaFija: 32691.18, porcentajeExcedente: 34.0 },
  { liMin: 375975.62, liMax: Infinity, cuotaFija: 117912.32, porcentajeExcedente: 35.0 },
];

// Subsidio al Empleo (Artículo 96 LISR)
export const SUBSIDIO_EMPLEO_2026 = [
  { liMin: 0.01, liMax: 7382.33, subsidio: 407.02 },
  { liMin: 7382.34, liMax: 87644.29, subsidio: 407.02 }, // Simplificado
];

// ============================================================
// OBLIGACIONES FISCALES 2026
// Fechas y plazos conforme al CFF y RMF
// ============================================================
export const TAX_OBLIGATIONS_2026 = [
  {
    id: 'decl-isr-pf-mensual',
    name: 'Declaración mensual ISR - Personas Físicas',
    description:
      'Declaración y pago de ISR para personas físicas con actividad empresarial o profesional',
    type: 'ISR',
    appliesTo: 'PF',
    recurrence: 'monthly',
    dueDay: 17, // Del mes siguiente
    legalBasis: 'Art. 81 LISR, Art. 32 CFF',
  },
  {
    id: 'decl-iva-pf-mensual',
    name: 'Declaración mensual IVA',
    description: 'Pago provisional del IVA correspondiente al mes anterior',
    type: 'IVA',
    appliesTo: 'AMBOS',
    recurrence: 'monthly',
    dueDay: 17,
    legalBasis: 'Art. 28 LIVA, Art. 32 CFF',
  },
  {
    id: 'decl-anual-pm',
    name: 'Declaración anual Personas Morales',
    description: 'Presentación de declaración anual de personas morales para el ejercicio anterior',
    type: 'ISR',
    appliesTo: 'PM',
    recurrence: 'annual',
    dueDate: '2026-03-31',
    legalBasis: 'Art. 76 LISR',
  },
  {
    id: 'decl-anual-pf',
    name: 'Declaración anual Personas Físicas',
    description: 'Presentación de declaración anual de personas físicas del ejercicio anterior',
    type: 'ISR',
    appliesTo: 'PF',
    recurrence: 'annual',
    dueDate: '2026-04-30',
    legalBasis: 'Art. 150 LISR',
  },
  {
    id: 'info-pagos-isr-retenciones',
    name: 'Informativa de Pagos e ISR Retenido',
    description:
      'Envío de información de pagos realizados e ISR retenido a terceros (personas físicas y morales)',
    type: 'INFORMATIVA',
    appliesTo: 'AMBOS',
    recurrence: 'monthly',
    dueDay: 17,
    legalBasis: 'Art. 86 LISR, Art. 5 RMF',
  },
];

// ============================================================
// DÍAS INHÁBILES DEL SAT (ARTÍCULO 12 CFF)
// Si una obligación vence en día inhábil, se traslada al siguiente día hábil
// ============================================================
export const SAT_HOLIDAYS_2026 = [
  // Días festivos civiles
  { date: '2026-01-01', name: 'Año Nuevo' },
  { date: '2026-02-02', name: 'Primer lunes de febrero (Constitución)' },
  { date: '2026-03-16', name: 'Tercer lunes de marzo (Benito Juárez)' },
  { date: '2026-05-01', name: 'Día del Trabajo' },
  { date: '2026-09-16', name: 'Independencia de México' },
  { date: '2026-11-16', name: 'Tercer lunes de noviembre (Revolución)' },
  { date: '2026-12-25', name: 'Navidad' },
  // Semana Santa 2026
  { date: '2026-04-09', name: 'Jueves Santo' },
  { date: '2026-04-10', name: 'Viernes Santo' },
  // Vacaciones del Poder Judicial (20 de diciembre al 6 de enero)
  // Se considera cada día de este período como inhábil
];

// Función para determinar si una fecha es día inhábil
export const isNonWorkingDay = (date: Date): boolean => {
  const dayOfWeek = date.getDay();
  // Sábado (6) y domingo (0) son días no hábiles
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return true;
  }

  // Verificar contra lista de festivos
  const dateStr = date.toISOString().split('T')[0];
  return SAT_HOLIDAYS_2026.some((holiday) => holiday.date === dateStr);
};

// Función para obtener el siguiente día hábil si la fecha es inhábil
export const getNextWorkingDay = (date: Date): Date => {
  const result = new Date(date);
  while (isNonWorkingDay(result)) {
    result.setDate(result.getDate() + 1);
  }
  return result;
};

// ============================================================
// CONTRIBUCIONES Y PORCENTAJES
// ============================================================
export const IVA_RATES = {
  general: 16,
  foodAndMeds: 0, // Exento en algunos casos
  borderRegion: 8, // Región fronteriza (art. 2-A LIVA)
};

export const IEPS_RATES = {
  fuel: 0.384, // Gasolinas, diésel, etc.
  alchohol: 0.5,
  tobacco: 1.0,
  sugaryDrinks: 0.1,
};

// ============================================================
// LÍMITES Y UMBRALES
// ============================================================
export const FISCAL_LIMITS = {
  salarioMinimoAnual2026: 248835.6, // Aprox
  salarioMinimoMensual2026: 20736.3, // Aprox
  limitePapelesIngresos: 2000, // Art. 27 fracción III LISR
  limiteSimpledTarjeta: 2000,
  umaValue2026: 346.41, // UMA (Unidad de Medida y Actualización)
  resicoCeiling: 3500000, // Régimen Simplificado de Confianza
};

// ============================================================
// TIPOS Y ENUMERACIONES
// ============================================================
export enum TaxType {
  ISR = 'ISR',
  IVA = 'IVA',
  IEPS = 'IEPS',
  INFORMATIVA = 'INFORMATIVA',
}

export enum AppliesTo {
  PF = 'PF', // Persona Física
  PM = 'PM', // Persona Moral
  AMBOS = 'AMBOS',
}

export enum Recurrence {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  ANNUAL = 'annual',
}

export enum PlanType {
  BASIC = 'basic',
  PROFESSIONAL = 'professional',
}

// ============================================================
// MENSAJES Y TEXTOS
// ============================================================
export const FISCAL_MESSAGES = {
  ISR: {
    exentoMenorSalarioMinimo: 'Ingreso por debajo del salario mínimo: posiblemente exento de ISR',
    subsidioNoDisponible: 'No aplica subsidio al empleo',
  },
  validation: {
    invalidRFC: 'RFC inválido',
    invalidCURP: 'CURP inválido',
  },
};

// ============================================================
// ENDPOINTS EXTERNOS
// ============================================================
export const EXTERNAL_APIS = {
  sat: {
    baseUrl: 'https://www.sat.gob.mx',
    rfc: 'https://www.sat.gob.mx/aplicacion/operacion/consultarEstatus',
  },
  banxico: {
    baseUrl: 'https://www.banxico.org.mx',
  },
};

export default {
  ISR_TARIFFS_2026,
  TAX_OBLIGATIONS_2026,
  SAT_HOLIDAYS_2026,
  isNonWorkingDay,
  getNextWorkingDay,
  IVA_RATES,
  IEPS_RATES,
  FISCAL_LIMITS,
  TaxType,
  AppliesTo,
  Recurrence,
  PlanType,
};
