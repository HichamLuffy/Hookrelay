#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/064603028e856363eab911936ff6fe7f26e79ede32933187d785ad2bb9a7fea4/contract';
import endContract from '../../snapshots/064603028e856363eab911936ff6fe7f26e79ede32933187d785ad2bb9a7fea4/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/0f12e4f7a4fb3762c115b665a100add136cb5fe6c4fa2ba686bd36cb89abf1e2/contract';
import startContract from '../../snapshots/0f12e4f7a4fb3762c115b665a100add136cb5fe6c4fa2ba686bd36cb89abf1e2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('username', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_username_key',
        columns: ['username'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
