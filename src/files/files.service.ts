import { BadRequestException, Injectable } from '@nestjs/common';
import { existsSync } from 'fs';
import { join } from 'path';
 

@Injectable()
export class FilesService {
  

    getStaticProductImage(id: string){
        const path = join(__dirname, '../../static/products', id);

        if(!existsSync(path))
            throw new BadRequestException(`No product found with image ${id}`);

        return path;

    }
  
 
}
