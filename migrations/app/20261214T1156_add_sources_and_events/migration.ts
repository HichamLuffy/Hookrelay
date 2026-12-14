#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/2f08cc69eb0bd64a38a49670f268142b51643505839a9e76ed38ce914f26f964/contract';
import endContract from '../../snapshots/2f08cc69eb0bd64a38a49670f268142b51643505839a9e76ed38ce914f26f964/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7f579e58548b475e7435117102d7e8d39b54648270bfc814ce374672733cfbc0/contract';
import startContract from '../../snapshots/7f579e58548b475e7435117102d7e8d39b54648270bfc814ce374672733cfbc0/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'events',
        columns: [
          col('body', 'bytea', { notNull: true, codecRef: { codecId: 'pg/bytea@1' } }),
          col('body_size', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('content_type', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('headers', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('idempotency_key', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('received_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('source_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('source_ip', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'source',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ingest_token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'events',
        constraint: 'events_source_id_idempotency_key_key',
        columns: ['source_id', 'idempotency_key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'source',
        constraint: 'source_ingest_token_key',
        columns: ['ingest_token'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'events',
        index: 'events_source_id_idx_b2d19e21',
        columns: ['source_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'events',
        index: 'events_source_id_received_at_idx_ce362988',
        columns: ['source_id', 'received_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'source',
        index: 'source_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'events',
        foreignKey: {
          name: 'events_source_id_fkey',
          columns: ['source_id'],
          references: { schema: 'public', table: 'source', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'source',
        foreignKey: {
          name: 'source_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
