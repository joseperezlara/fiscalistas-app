import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '@config/supabase.service';
import { TAX_OBLIGATIONS_2026, getNextWorkingDay } from '@common/constants/fiscal.constants';

@Injectable()
export class CalendarService {
  private logger = new Logger('CalendarService');

  constructor(private supabaseService: SupabaseService) {}

  /**
   * Obtiene las obligaciones fiscales del mes especificado
   */
  async getObligations(year: number, month: number) {
    try {
      this.logger.log(`📅 Obteniendo obligaciones para ${year}-${month.toString().padStart(2, '0')}`);

      // TODO: Obtener de BD
      // Por ahora retorna las constantes
      return {
        year,
        month,
        obligations: TAX_OBLIGATIONS_2026,
        holidays: [], // TODO: Obtener de BD
      };
    } catch (error) {
      this.logger.error('Error obteniendo obligaciones:', error);
      throw error;
    }
  }

  /**
   * Programa un recordatorio para una obligación
   */
  async setReminder(userId: string, obligationId: string, remindDaysBefore: number) {
    try {
      this.logger.log(`⏰ Recordatorio programado para ${remindDaysBefore} días antes`);

      // TODO: Calcular fecha del recordatorio
      // TODO: Guardar en BD
      // TODO: Programar notificación FCM

      return {
        message: 'Recordatorio programado (TODO: implementar)',
        user_id: userId,
        obligation_id: obligationId,
      };
    } catch (error) {
      this.logger.error('Error programando recordatorio:', error);
      throw error;
    }
  }
}
