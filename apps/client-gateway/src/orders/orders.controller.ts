import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Inject,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { ByStatusOrderDto, CreateOrderDto, StatusOrderDto } from './dto';
import { NATS_SERVICE } from 'src/config';
import { catchError } from 'rxjs';
import { ValidateStatusPipe } from './pipes/validateStatus.pipe';

@Controller('orders')
export class OrdersController {
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.client.send({ cmd: 'create_order' }, createOrderDto).pipe(
      catchError((error) => {
        throw new RpcException(error);
      }),
    );
  }

  @Get()
  findAll(@Query() statusOrderDto: StatusOrderDto) {
    return this.client.send({ cmd: 'findall_orders' }, statusOrderDto).pipe(
      catchError((error) => {
        throw new RpcException(error);
      }),
    );
  }

  @Get(':status')
  findbyStatus(@Param('status', ValidateStatusPipe) status: ByStatusOrderDto) {
    return this.client.send({ cmd: 'findbystatus_orders' }, status).pipe(
      catchError((error) => {
        throw new RpcException(error);
      }),
    );
  }

  @Get('id/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.client.send({ cmd: 'findone_order' }, { id }).pipe(
      catchError((error) => {
        throw new RpcException(error);
      }),
    );
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() byStatusOrderDto: ByStatusOrderDto,
  ) {
    return this.client
      .send({ cmd: 'changestatus_order' }, { id, ...byStatusOrderDto })
      .pipe(
        catchError((error) => {
          throw new RpcException(error);
        }),
      );
  }
}
