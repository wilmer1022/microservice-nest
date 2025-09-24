import { Injectable, PipeTransform } from '@nestjs/common';
import { OrderStatus, OrderStatusList } from '../dto/enum/order.enum';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class ValidateStatusPipe implements PipeTransform {
  transform(value: string) {
    if (!OrderStatusList.includes(value as OrderStatus)) {
      throw new RpcException(
        `Invalid status: ${value}. Possible status values are ${OrderStatusList.join(', ')}`,
      );
    }
    return { status: value };
  }
}
