import { Module } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { AlertsController } from './alerts.controller';
import { SupabaseModule } from '@config/supabase.module';

@Module({
  imports: [SupabaseModule],
  controllers: [AlertsController],
  providers: [AlertsService],
})
export class AlertsModule {}
