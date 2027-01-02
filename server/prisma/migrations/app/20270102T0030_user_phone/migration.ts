#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0098bc68c6be602b7b14be50f92484ea3b23ca29b6344479972780d349fc93d7/contract';
import endContract from '../../snapshots/0098bc68c6be602b7b14be50f92484ea3b23ca29b6344479972780d349fc93d7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/912b2cbf8f410039ec1bc8bc5721a72a5b2f8849fc5c72b1d9e7fdceb9526210/contract';
import startContract from '../../snapshots/912b2cbf8f410039ec1bc8bc5721a72a5b2f8849fc5c72b1d9e7fdceb9526210/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
