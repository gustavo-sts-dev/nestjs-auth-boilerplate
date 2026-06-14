import { DataSource, DataSourceOptions } from 'typeorm';
import { $env } from './configs/env.config.js';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  port: $env.DB_PORT,
  username: $env.DB_USERNAME,
  password: $env.DB_PASSWORD,
  database: $env.DB_NAME,
  host: $env.DB_HOST,
  synchronize: false,
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
};

export const AppDataSource = new DataSource(dataSourceOptions);
