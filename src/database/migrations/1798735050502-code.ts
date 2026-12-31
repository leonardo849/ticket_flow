import { MigrationInterface, QueryRunner } from "typeorm";

export class Code1798735050502 implements MigrationInterface {
    name = 'Code1798735050502'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "code_hash" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "code_hash"`);
    }

}
