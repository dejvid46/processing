import { Module } from '@nestjs/common';
import { RabbitMQService } from './rabbirmq.service';

@Module({
  providers: [RabbitMQService],
  exports: [RabbitMQService]
})
export class RabbitMQModule {}