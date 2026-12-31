import { MigrationInterface, QueryRunner } from "typeorm";

export class Cascade1798657375079 implements MigrationInterface {
    name = 'Cascade1798657375079'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform-admins" DROP CONSTRAINT "FK_1bb5f90d243788cb19bad10ed1e"`);
        await queryRunner.query(`ALTER TABLE "platform-admins" ADD CONSTRAINT "FK_1bb5f90d243788cb19bad10ed1e" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform-admins" DROP CONSTRAINT "FK_1bb5f90d243788cb19bad10ed1e"`);
        await queryRunner.query(`ALTER TABLE "platform-admins" ADD CONSTRAINT "FK_1bb5f90d243788cb19bad10ed1e" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
