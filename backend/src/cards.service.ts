import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

// Use same Redis connection from Docker
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: 6379,
});

@Injectable()
export class CardsService {
  async handleTap(uid: string) {
    // Store with 30s expiry
    await redis.set('latest_tap_card', uid, 'EX', 30);
    return { status: 'OK', uid };
  }

  async getLatestTap() {
    const uid = await redis.get('latest_tap_card');
    return { uid };
  }
}
