import { db } from "../src/prisma/db";

async function main() {
  const users = await db.orm.public.User.all();
  const missing = users.filter((u) => !u.username);
  console.log(`${missing.length} user(s) without username`);

  for (const user of missing) {
    // email prefix + 6 chars of the id = unique enough for old rows
    const base = user.email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "_");
    const username = `${base}_${user.id.slice(0, 6)}`;

    await db.orm.public.User.where({ id: user.id }).update({ username });
    console.log(`  ${user.email} -> ${username}`);
  }

  await db.close(); // scripts must close the connection pool or they never exit
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});