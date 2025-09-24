import { Controller, Get, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NATS_SERVICE } from 'src/config';

@Controller('auth')
export class AuthController {
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) {}

  @Post('register')
  registerUser() {
    return this.client.send({ cmd: 'auth.register.user' }, {});
  }

  @Post('login')
  loginUser() {
    return this.client.send({ cmd: 'auth.login.user' }, {});
  }

  @Get('verify')
  verifyUser() {
    return this.client.send({ cmd: 'auth.verify.user' }, {});
  }
}
