import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePlatformAdmin1798656942601 implements MigrationInterface {
    name = 'CreatePlatformAdmin1798656942601'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "platform-admins" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, CONSTRAINT "REL_1bb5f90d243788cb19bad10ed1" UNIQUE ("user_id"), CONSTRAINT "PK_ed6cdecf205efdeba50e644327f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "users" ADD "verified" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "platform-admins" ADD CONSTRAINT "FK_1bb5f90d243788cb19bad10ed1e" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform-admins" DROP CONSTRAINT "FK_1bb5f90d243788cb19bad10ed1e"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "verified"`);
        await queryRunner.query(`DROP TABLE "platform-admins"`);
    }

}
