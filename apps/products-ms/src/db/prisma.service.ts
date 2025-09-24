import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger('PrismaService');
  async onModuleInit() {
    await this.$connect()
      .then(() => this.logger.log('Database connected'))
      .catch((error: Error) =>
        this.logger.error(`Database connection failed: ${error.message}`),
      );
  }
}
