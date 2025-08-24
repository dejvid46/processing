import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import { RabbitMQService } from 'src/rabbitmq/rabbirmq.service';
import configuration from 'src/config/configuration';

@Controller('upload')
export class UploadController {
  constructor(
    private readonly producerService: RabbitMQService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: configuration().uploads,
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const filename = `${uuidv4()}${ext}`;
        cb(null, filename);
      }
    })
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {

    let a = await this.producerService.sendMessage(configuration().RMQPattern, {
      filename: file.filename,
      path: `${configuration().uploads}/${file.filename}`,
      targetFormat: 'png',
    });

    console.log(a);

    return {
      originalName: file.originalname,
      filename: file.filename,
      path: file.path,
    };
  }
}