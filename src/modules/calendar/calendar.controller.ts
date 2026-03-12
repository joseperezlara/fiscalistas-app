import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CalendarService } from './calendar.service';

@Controller('calendar')
export class CalendarController {
  constructor(private calendarService: CalendarService) {}

  /**
   * GET /calendar/:year/:month
   * Obtiene las obligaciones del mes
   */
  @Get(':year/:month')
  @UseGuards(AuthGuard('jwt'))
  async getObligations(@Param('year') year: number, @Param('month') month: number) {
    return this.calendarService.getObligations(year, month);
  }

  /**
   * POST /calendar/reminder
   * Programa un recordatorio
   */
  @Post('reminder')
  @UseGuards(AuthGuard('jwt'))
  async setReminder(
    @Request() req,
    @Body() body: { obligationId: string; remindDaysBefore: number },
  ) {
    return this.calendarService.setReminder(req.user.id, body.obligationId, body.remindDaysBefore);
  }
}
