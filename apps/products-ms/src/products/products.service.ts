import { HttpStatus, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/db/prisma.service';
import { paginationCount, PaginationDto } from 'src/common';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  create(createProductDto: CreateProductDto) {
    return this.prisma.product.create({
      data: createProductDto,
    });
  }

  async findAll(paginationDto: PaginationDto) {
    const { page, limit } = paginationDto;

    const totalPages = await this.prisma.product.count({
      where: { available: true },
    });
    const lastPage = Math.ceil(totalPages / limit);

    return {
      data: await this.prisma.product.findMany({
        skip: paginationCount(page, limit),
        take: limit,
        where: {
          available: true,
        },
      }),
      meta: {
        total: totalPages,
        page,
        lastPage,
      },
    };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findFirst({
      where: { id, available: true },
    });

    if (!product)
      throw new RpcException({
        message: `Product with id ${id} not found`,
        status: HttpStatus.NOT_FOUND,
      });

    return {
      data: product,
    };
  }

  async update(updateProductDto: UpdateProductDto) {
    const { id, ...data } = updateProductDto;

    try {
      await this.findOne(id);
    } catch (error) {
      throw new RpcException({
        message: `Unexpected error: ${error.message}`,
        status: HttpStatus.BAD_REQUEST,
      });
    }
    return this.prisma.product.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    try {
      await this.findOne(id);
    } catch (error) {
      throw new RpcException({
        message: `Unexpected error: ${error.message}`,
        status: HttpStatus.BAD_REQUEST,
      });
    }
    await this.prisma.product.update({
      where: { id },
      data: {
        available: false,
      },
    });
    return `Product delected succesfuly`;
  }

  async validate(ids: number[]) {
    ids = Array.from(new Set(ids));

    try {
      const products = await this.prisma.product.findMany({
        where: {
          id: {
            in: ids,
          },
        },
      });
      if (products.length < 1)
        throw new RpcException({
          message: 'None product was found',
          status: HttpStatus.NOT_FOUND,
        });
      if (products.length !== ids.length)
        throw new RpcException({
          message: 'Some products were not found',
          status: HttpStatus.BAD_REQUEST,
        });
      return products;
    } catch (error) {
      throw new RpcException({
        message: `Unexpected error: ${error.message}`,
        status: HttpStatus.NOT_FOUND,
      });
    }
  }
}
