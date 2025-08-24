import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  //app.connectMicroservice(rabbitMQConfig());
  
  await app.startAllMicroservices();
  await app.listen(parseInt(process.env.PORT || "3000", 10));
}

bootstrap();