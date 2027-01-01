#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/43966c1a227862881ee78d489c645dca781ba82c2db8592a5c0e520b90d30839/contract';
import startContract from '../../snapshots/43966c1a227862881ee78d489c645dca781ba82c2db8592a5c0e520b90d30839/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f1a501f929e5fefc7679b777b80b3ab661950ea6495e5867fe7949a9f8bfad80/contract';
import endContract from '../../snapshots/f1a501f929e5fefc7679b777b80b3ab661950ea6495e5867fe7949a9f8bfad80/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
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
        table: 'attempts',
        columns: [
          col('delivery_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('duration_ms', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('error', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('number', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('response_body', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('response_status', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('started_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'deliveries',
        columns: [
          col('attempt_count', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('destination_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('event_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('locked_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('locked_by', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('max_attempts', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('next_attempt_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'deliveries_status_check_182dd850',
            sql`"status" IN ('pending', 'in_progress', 'succeeded', 'dead', 'cancelled')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'attempts',
        constraint: 'attempts_delivery_id_number_key',
        columns: ['delivery_id', 'number'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'deliveries',
        constraint: 'deliveries_event_id_destination_id_key',
        columns: ['event_id', 'destination_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'attempts',
        index: 'attempts_delivery_id_idx_37cce61e',
        columns: ['delivery_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'deliveries',
        index: 'deliveries_destination_id_idx_de697e04',
        columns: ['destination_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'deliveries',
        index: 'deliveries_event_id_idx_a0568112',
        columns: ['event_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'deliveries',
        index: 'deliveries_status_next_attempt_at_idx_139f8e47',
        columns: ['status', 'next_attempt_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'deliveries',
        index: 'deliveries_user_id_created_at_idx_b562028f',
        columns: ['user_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'deliveries',
        index: 'deliveries_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'attempts',
        foreignKey: {
          name: 'attempts_delivery_id_fkey',
          columns: ['delivery_id'],
          references: { schema: 'public', table: 'deliveries', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'deliveries',
        foreignKey: {
          name: 'deliveries_destination_id_fkey',
          columns: ['destination_id'],
          references: { schema: 'public', table: 'destinations', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'deliveries',
        foreignKey: {
          name: 'deliveries_event_id_fkey',
          columns: ['event_id'],
          references: { schema: 'public', table: 'events', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'deliveries',
        foreignKey: {
          name: 'deliveries_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
