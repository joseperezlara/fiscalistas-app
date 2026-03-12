import { Controller, Post, Get, Body, UseGuards, Request, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  private logger = new Logger('ChatController');

  constructor(private chatService: ChatService) {}

  /**
   * POST /chat/message
   * Envía un mensaje al asistente fiscal
   */
  @Post('message')
  @UseGuards(AuthGuard('jwt'))
  async sendMessage(@Request() req: any, @Body() body: { message: string }) {
    this.logger.log(`📤 Mensaje recibido de usuario ${req.user.id.substring(0, 8)}...`);
    return this.chatService.sendMessage(req.user.id, body.message);
  }

  /**
   * GET /chat/history
   * Obtiene el historial de conversaciones
   */
  @Get('history')
  @UseGuards(AuthGuard('jwt'))
  async getHistory(@Request() req: any) {
    return this.chatService.getConversationHistory(req.user.id);
  }
}
