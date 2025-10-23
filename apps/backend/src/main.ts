import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS configurado para Codespaces
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      /\.app\.github\.dev$/, // Aceita qualquer URL do Codespaces
    ],
    credentials: true,
  });
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));
  
  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0'); // Escutar em todas as interfaces
  
  console.log(`🚀 Backend rodando em http://localhost:${port}`);
}
bootstrap();
