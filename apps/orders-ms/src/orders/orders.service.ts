import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { PrismaService } from 'src/db/prisma.service';
import {
  ByStatusOrderDto,
  ChangeOrderStatusDto,
  CreateOrderDto,
  StatusOrderDto,
} from './dto';
import { paginationCount } from 'src/common';
import { NATS_SERVICE } from 'src/config/services';
import { catchError, firstValueFrom } from 'rxjs';
import { ProductType } from 'src/types';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    @Inject(NATS_SERVICE) private readonly client: ClientProxy,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const productIds = createOrderDto.items.map((item) => item.productId);
      const products: ProductType[] = await firstValueFrom(
        this.client.send({ cmd: 'validate_products' }, productIds).pipe(
          catchError((error) => {
            throw new RpcException(error);
          }),
        ),
      );

      const totalAmount = createOrderDto.items.reduce((acc, orderItem) => {
        const price = products.find(
          (product) => product.id === orderItem.productId,
        ).price;

        return acc + price * orderItem.quantity;
      }, 0);

      const totalItems = createOrderDto.items.reduce((acc, orderItem) => {
        return acc + orderItem.quantity;
      }, 0);

      const order = await this.prisma.order.create({
        data: {
          totalAmount,
          totalItems,
          status: 'PENDING',
          OrderItem: {
            createMany: {
              data: createOrderDto.items.map((orderItem) => ({
                price: products.find(
                  (product) => product.id === orderItem.productId,
                ).price,
                productId: orderItem.productId,
                quantity: orderItem.quantity,
              })),
            },
          },
        },
        include: {
          OrderItem: {
            select: {
              productId: true,
              price: true,
              quantity: true,
            },
          },
        },
      });

      return {
        ...order,
        OrderItem: order.OrderItem.map((orderItem) => ({
          name: products.find((product) => product.id === orderItem.productId)
            .name,
          ...orderItem,
        })),
      };
    } catch (error) {
      throw new RpcException({
        message: `An error had ocurred: ${error}`,
        status: HttpStatus.BAD_REQUEST,
      });
    }
  }

  async findAll(statusOrderDto: StatusOrderDto) {
    const { page, limit, status } = statusOrderDto;

    const totalPages = await this.prisma.order.count({
      where: {
        status,
      },
    });
    const lastPage = Math.ceil(totalPages / limit);

    return {
      data: await this.prisma.order.findMany({
        skip: paginationCount(page, limit),
        take: limit,
        where: { status },
      }),
      meta: {
        total: totalPages,
        page,
        lastPage,
      },
    };
  }

  async findbyStatus(byStatusOrderDto: ByStatusOrderDto) {
    return {
      data: await this.prisma.order.findMany({
        where: {
          status: byStatusOrderDto.status,
        },
      }),
    };
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findFirst({
      where: { id },
      include: {
        OrderItem: {
          select: {
            productId: true,
            price: true,
            quantity: true,
          },
        },
      },
    });

    if (!order)
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with id ${id} not found.`,
      });

    const productIds = order.OrderItem.map((orderItem) => orderItem.productId);
    const products: ProductType[] = await firstValueFrom(
      this.client.send({ cmd: 'validate_products' }, productIds),
    );

    return {
      ...order,
      OrderItem: order.OrderItem.map((orderItem) => ({
        name: products.find((product) => product.id === orderItem.productId)
          .name,
        ...orderItem,
      })),
    };
  }

  async changeOrderStatus(changeOrderStatusDto: ChangeOrderStatusDto) {
    const order = await this.prisma.order.findFirst({
      where: { id: changeOrderStatusDto.id },
    });

    if (!order)
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with id ${changeOrderStatusDto.id} not found.`,
      });

    return this.prisma.order.update({
      where: { id: changeOrderStatusDto.id },
      data: {
        status: changeOrderStatusDto.status,
      },
    });
  }
}
