import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GamificationService } from './gamification.service';
import { ActionType } from '@prisma/client';

@Controller('gamification')
export class GamificationController {
  constructor(private gamificationService: GamificationService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('action')
  async registerAction(
    @Request() req,
    @Body() body: { type: ActionType; metadata?: any },
  ) {
    return this.gamificationService.registerAction(
      req.user.userId,
      body.type,
      body.metadata,
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('progress')
  async getProgress(@Request() req) {
    return this.gamificationService.getUserProgress(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('ranking')
  async getRanking(@Query('period') period?: 'day' | 'week' | 'month' | 'all') {
    return this.gamificationService.getRanking(period || 'all');
  }
}
