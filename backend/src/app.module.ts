import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StudiesController } from './studies.controller';

@Module({
  imports: [],
  controllers: [AppController, StudiesController],
  providers: [AppService],
})
export class AppModule {}
