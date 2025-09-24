import { OrderStatus } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { OrderStatusList } from './enum/order.enum';
import { PaginationDto } from 'src/common';

export class StatusOrderDto extends PaginationDto {
  @IsEnum(OrderStatusList, {
    message: `Posible status values are ${OrderStatusList}`,
  })
  @IsOptional()
  status?: OrderStatus = OrderStatus.PENDING;
}

export class ByStatusOrderDto {
  @IsEnum(OrderStatusList, {
    message: `Posible status values are ${OrderStatusList}`,
  })
  @IsOptional()
  status?: OrderStatus = OrderStatus.PENDING;
}
