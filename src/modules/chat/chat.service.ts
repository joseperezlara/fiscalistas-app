import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '@config/supabase.service';
import { ConfigService } from '@config/config.service';
import axios from 'axios';

@Injectable()
export class ChatService {
  private logger = new Logger('ChatService');
  private openaiApiKey: string;
  private openaiModel: string;

  constructor(
    private supabaseService: SupabaseService,
    private configService: ConfigService,
  ) {
    this.openaiApiKey = this.configService.getOpenAIApiKey();
    this.openaiModel = this.configService.getOpenAIModel();
  }

  /**
   * Envía un mensaje al asistente fiscal IA
   */
  async sendMessage(userId: string, message: string) {
    try {
      this.logger.log(`💬 Mensaje de ${userId.substring(0, 8)}...: ${message.substring(0, 50)}...`);

      // TODO: Obtener historial de conversación del usuario
      // TODO: Llamar a OpenAI API con streaming
      // TODO: Guardar mensaje en BD

      return {
        message: 'Respuesta simulada del asistente fiscal (TODO: implementar OpenAI)',
        user_id: userId,
        role: 'assistant',
      };
    } catch (error) {
      this.logger.error('Error en sendMessage:', error);
      throw error;
    }
  }

  /**
   * Obtiene el historial de conversación
   */
  async getConversationHistory(userId: string, conversationId?: string) {
    try {
      let query = this.supabaseService.getClient().from('chat_messages').select('*');

      if (conversationId) {
        query = query.eq('conversation_id', conversationId);
      }

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      return data || [];
    } catch (error) {
      this.logger.error('Error obteniendo historial:', error);
      throw error;
    }
  }

  /**
   * Llama a OpenAI API (implementación futura)
   * Este es el corazón del asistente fiscal
   */
  private async callOpenAI(
    systemPrompt: string,
    messages: Array<{ role: string; content: string }>,
  ): Promise<string> {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: this.openaiModel,
          temperature: this.configService.getOpenAITemperature(),
          max_tokens: this.configService.getOpenAIMaxTokens(),
          messages: [
            { role: 'system', content: systemPrompt },
            ...messages,
          ],
          stream: false,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      this.logger.error('Error llamando a OpenAI:', error);
      throw error;
    }
  }
}
