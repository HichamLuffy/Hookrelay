#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/064603028e856363eab911936ff6fe7f26e79ede32933187d785ad2bb9a7fea4/contract';
import startContract from '../../snapshots/064603028e856363eab911936ff6fe7f26e79ede32933187d785ad2bb9a7fea4/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7f579e58548b475e7435117102d7e8d39b54648270bfc814ce374672733cfbc0/contract';
import endContract from '../../snapshots/7f579e58548b475e7435117102d7e8d39b54648270bfc814ce374672733cfbc0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.setNotNull({ schema: 'public', table: 'users', column: 'username' })];
  }
}

MigrationCLI.run(import.meta.url, M);
