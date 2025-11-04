import { BadRequestException, Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import { RabbitMQService } from 'src/rabbitmq/rabbirmq.service';
import configuration from 'src/config/configuration';

interface DoneMessage {
  status: 'done',
  output: string
}

interface ErrorMessage {
  status: 'error',
  error: any
}

type Message = DoneMessage | ErrorMessage;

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
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('convertTo') convertTo: string,
  ) {

    if (!configuration().allowedFormats.includes(convertTo)) {
      throw new BadRequestException(
        `Invalid format. Allowed values are: ${configuration().allowedFormats.join(', ')}`,
      );
    }

    let convertedFile: Message = await this.producerService.sendMessage(configuration().RMQPattern, {
      filename: file.filename,
      path: `${configuration().uploads}/${file.filename}`,
      targetFormat: convertTo,
    });

    console.log(convertedFile);

    if (convertedFile.status === "error") {
      return {
        status: "error",
        error: convertedFile.error
      };
    }

    return {
      status: convertedFile.status,
      body: {
        originalName: file.originalname,
        filename: convertedFile.output,
        path: configuration().converted + "/" + convertedFile.output,
      }
    };
  }
}