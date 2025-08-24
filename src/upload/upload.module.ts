import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { RabbitMQModule } from 'src/rabbitmq/rabbitmq.module';


@Module({
  imports: [RabbitMQModule],
  controllers: [UploadController],
})
export class UploadModule {}