import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  console.log('Starting server on 0.0.0.0:3000...');
  await app.listen(3000, '0.0.0.0');
  console.log('Server is listening!');
}
bootstrap();
