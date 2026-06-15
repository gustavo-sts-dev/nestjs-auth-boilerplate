import { MigrationInterface, QueryRunner } from 'typeorm';

export class V21781534609710 implements MigrationInterface {
  name = 'V21781534609710';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" character varying(50) NOT NULL, "email" character varying(100) NOT NULL, "password" character varying(256) NOT NULL, CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "blocked_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "jti" uuid NOT NULL, "expiresAt" TIMESTAMP NOT NULL, CONSTRAINT "UQ_2d561ee7d0f2ddbcf8b44bfb3ce" UNIQUE ("jti"), CONSTRAINT "PK_92cc99913b38b2943490053d5cc" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "blocked_tokens"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
