import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@config/config.module';
import { ConfigService } from '@config/config.service';
import { SupabaseModule } from '@config/supabase.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const jwtExpiration = configService.getJwtExpiration(); // "7d" o "604800"
        
        return {
          secret: configService.getJwtSecret(),
          signOptions: {
            expiresIn: jwtExpiration, // String como "7d" es válido en @nestjs/jwt
          } as any, // Cast a 'any' para evitar conflicto de tipos
        };
      },
    }),
    ConfigModule,
    SupabaseModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}