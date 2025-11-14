import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OllamaService } from './ollama.service';

@Controller('ollama')
export class OllamaController {
  constructor(private readonly ollamaService: OllamaService) {}


  @Get()
  queyServer() {
    return this.ollamaService.queyServer();
  }

  
}
