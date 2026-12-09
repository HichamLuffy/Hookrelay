import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

function createClient(){
  return postgres({
    contract,
    url: process.env['DATABASE_URL']!,
  });
}

const globalForDb = globalThis as unknown as { __db?:ReturnType<typeof createClient>  };

export const db = globalForDb.__db ?? createClient();

if (process.env["NODE_ENV"] !== "production") globalForDb.__db = db;