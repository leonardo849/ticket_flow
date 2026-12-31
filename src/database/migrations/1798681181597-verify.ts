import { MigrationInterface, QueryRunner } from "typeorm";

export class Verify1798681181597 implements MigrationInterface {
    name = 'Verify1798681181597'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "verificationExpiresAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "verificationExpiresAt"`);
    }

}
