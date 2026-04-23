import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('founding-spots')
  async getFoundingSpots() {
    return this.usersService.getFoundingSpotsRemaining();
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async getProfile(@Request() req) {
    return this.usersService.getProfile(req.user.id);
  }

  @Patch('settings')
  @UseGuards(AuthGuard('jwt'))
  async updateSettings(@Request() req, @Body() settings: any) {
    return this.usersService.updateSettings(req.user.id, settings);
  }
}
