import { Controller, Get, Patch, Param, UseGuards, Request, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AlertsService } from './alerts.service';

@Controller('alerts')
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async getAlerts(@Request() req, @Query('type') type?: string) {
    return this.alertsService.getAlerts(req.user.id, type);
  }

  @Patch(':id/read')
  @UseGuards(AuthGuard('jwt'))
  async markAsRead(@Request() req, @Param('id') alertId: string) {
    return this.alertsService.markAsRead(req.user.id, alertId);
  }
}
