import { Injectable } from '@nestjs/common';
import { ProductsService } from 'src/products/products.service';
import { initialData } from './data/seed-product';

@Injectable()
export class SeedService {

  constructor(
    private readonly productsService: ProductsService,
  ){}
  
  async runSeed() {
    await this.deleteProducts();

    await this.insertProducts();


    return 'Seed exe';
  }


  private async deleteProducts(){
    await this.productsService.deleteAllProducts();
    return true; 
  }

  private async insertProducts(){
    const products = initialData.products;
    const insertPromise: Promise<any>[] = [];
    products.forEach( product => {
      insertPromise.push(this.productsService.create(product));
    })
    await Promise.all(insertPromise);
    return true;
  }

}
