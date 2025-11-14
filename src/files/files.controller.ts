import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UseInterceptors, BadRequestException, Res } from '@nestjs/common';
import type { Response } from 'express';
import { FilesService } from './files.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { fileFilter, fileNamer } from './helpers';
import { ConfigService } from '@nestjs/config';

@Controller('files')
export class FilesController {
  constructor(
    private readonly filesService: FilesService,
    private readonly configService: ConfigService,
  ) {}

  @Post('product')
  @UseInterceptors(FileInterceptor('file', {
    fileFilter: fileFilter,
    //limits: {fileSize: 1000}
    storage: diskStorage({
      destination: './static/products',
      filename: fileNamer,
    })
  }))
  uploadProductImage( 
    @UploadedFile() file: Express.Multer.File
  ) {

    // console.log(file);

    if(!file){
      throw new BadRequestException(`Make sure that the file is an image`);
    }

    const secureUrl = `${this.configService.get('HOST_API')}files/product/${file.filename}`;

    return {
      secureUrl
    };
  }


  @Get('product/:id')
  findProductImage(
    @Res() res: Response,
    @Param('id') id: string
  ){

    const path = this.filesService.getStaticProductImage(id);


    // res.status(403).json({
    //   ok: false,
    //   path: path
    // })

    res.sendFile(path);
    
  }



}
