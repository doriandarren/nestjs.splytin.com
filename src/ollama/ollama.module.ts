import { Module } from '@nestjs/common';
import { OllamaService } from './ollama.service';
import { OllamaController } from './ollama.controller';
import { CommonModule } from 'src/common/common.module';

@Module({
  controllers: [OllamaController],
  providers: [OllamaService],
  imports: [ CommonModule],
})
export class OllamaModule {}
