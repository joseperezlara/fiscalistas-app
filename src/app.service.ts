import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AppService {
  private logger = new Logger('AppService');

  getHello(): object {
    return {
      message: '🎉 Fiscalistas.ai Backend API',
      version: '1.0.0',
      description: 'Asistente Fiscal Inteligente con IA para México',
      status: 'running',
      endpoints: {
        health: 'GET /health',
        auth: 'POST /auth/register, POST /auth/login',
        chat: 'POST /chat/message',
        calendar: 'GET /calendar/:year/:month',
        alerts: 'GET /alerts',
        users: 'GET /users/profile',
      },
      docs: 'http://localhost:3000/api/docs',
    };
  }
}
