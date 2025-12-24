import { Controller, Get, Post, Body } from '@nestjs/common';
import { CardsService } from './cards.service';

@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post('tap')
  tap(@Body() body: { uid: string }) {
    return this.cardsService.handleTap(body.uid);
  }

  @Get('latest-tap')
  getLatestTap() {
    return this.cardsService.getLatestTap();
  }
}
