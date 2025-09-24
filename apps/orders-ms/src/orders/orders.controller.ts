import { Controller, ParseUUIDPipe } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ByStatusOrderDto, ChangeOrderStatusDto, StatusOrderDto } from './dto';

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @MessagePattern({ cmd: 'create_order' })
  create(@Payload() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @MessagePattern({ cmd: 'findall_orders' })
  findAll(@Payload() statusOrderDto: StatusOrderDto) {
    return this.ordersService.findAll(statusOrderDto);
  }

  @MessagePattern({ cmd: 'findbystatus_orders' })
  findbyStatus(@Payload() byStatusOrderDto: ByStatusOrderDto) {
    return this.ordersService.findbyStatus(byStatusOrderDto);
  }

  @MessagePattern({ cmd: 'findone_order' })
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findOne(id);
  }

  @MessagePattern({ cmd: 'changestatus_order' })
  changeOrderStatus(@Payload() changeOrderStatusDto: ChangeOrderStatusDto) {
    return this.ordersService.changeOrderStatus(changeOrderStatusDto);
  }
}
