import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { PaginationDto } from 'src/common/dtos/pagination.dto';
import { validate as isUUID} from 'uuid';
import { ProductImage } from './entities/product-image.entity';


@Injectable()
export class ProductsService {

  private readonly logger = new Logger('ProductsService')

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,

    private dataSource: DataSource,
  ){}


  // Custom Para retornar las images como array solamete con las url
  async findOnePlain( term: string){
    const { images = [], ...rest } = await this.findOne(term);
    return {
      ...rest,
      images: images.map( img => img.url )
    }
  }


  async findAll(paginationDto: PaginationDto) {
    const { limit=10, offset=0 } = paginationDto;
    const products =  await this.productRepository.find({
      take: limit,
      skip: offset,
      relations: {
        images: true,
      }
    });


    return products.map((product) => ({
      ...product,
      images: product.images?.map(img => img.url)
    }))

  }

  async findOne(id: string) {

    let product: Product | null;

    if(isUUID(id)){
      product = await this.productRepository.findOneBy({ id });
    }else{
      //product = await this.productRepository.findOneBy({ slug: id });

      const queryBuilder = this.productRepository.createQueryBuilder('prod'); // el prod es como el alias

      product = await queryBuilder.where(`UPPER(title) =:title or slug=:slug`, {
        title: id.toUpperCase(),
        slug: id.toLocaleLowerCase(),
      })
      .leftJoinAndSelect('prod.images', 'prodImages')
      .getOne();

    }

    //const data = await this.productRepository.findOneBy({ id });
    if( !product )
      throw new NotFoundException(`Product with id ${id} not found`);

    return product;
  }


  async create(createProductDto: CreateProductDto) {
    
    try {     
   
      const {images = [], ...productDetails} = createProductDto;
      
      const product = this.productRepository.create({
        ...createProductDto,
        images: images.map( img => this.productImageRepository.create({ url: img }))
      });
      await this.productRepository.save(product);
      return { ...product, images };

    } catch (error) {
      this.handleDBException(error);
    }

  }


  async update(id: string, updateProductDto: UpdateProductDto) {

    const { images, ...toUpdate } = updateProductDto;
    
    const data = await this.productRepository.preload({
      id: id, 
      ...toUpdate
    });

    if( !data ) throw new NotFoundException(`Product with id ${id} not found`);


    //Create query runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    

    try {

      if(images){
        await queryRunner.manager.delete(ProductImage, {product: { id } })
        data.images = images.map(
          image => this.productImageRepository.create({ url: image })
        )
      }else{
        //
      }

      await queryRunner.manager.save(data);

      //await this.productRepository.save(data);
      await queryRunner.commitTransaction();
      await queryRunner.release();


      return this.findOnePlain(id);

    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.handleDBException(error);
    }
    
  }

  async remove(id: string) {


    const data = await this.findOne(id);
    
    await this.productRepository.remove(data);
    
    return `Delete #${id}`;
  }


  private handleDBException(error: any) {

    if(error.code === '23505')
      throw new BadRequestException(error.detail);
      

    this.logger.error(error);
    throw new InternalServerErrorException('Unexpected error, check server logs');
  }


  // Eliminar todos los productos para la seed
  async deleteAllProducts(){
    const query = this.productRepository.createQueryBuilder('product');

    try {

      return await query
      .delete()
      .where({})
      .execute();

    } catch (error) {
      this.handleDBException(error);
    }
  }


}
