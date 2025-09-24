import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'auth.register.user' })
  registerUser() {
    return 'registrar';
  }

  @MessagePattern({ cmd: 'auth.login.user' })
  loginUser() {
    return 'login';
  }

  @MessagePattern({ cmd: 'auth.verify.user' })
  verifyUser() {
    return 'verify';
  }
}
