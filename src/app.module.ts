import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { $env } from './configs/env.config';

const defaultOptions: TypeOrmModuleOptions = {
  type: 'postgres',
  port: $env.DB_PORT,
  username: $env.DB_USERNAME,
  password: $env.DB_PASSWORD,
  database: $env.DB_NAME,
  host: $env.DB_HOST,
  synchronize: false,
  migrations: [__dirname + '/migrations/**/*{.js,.ts}'],
};

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...defaultOptions,
      entities: [],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
