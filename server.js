const crypto = require("node:crypto");
const express = require("express");
const { Pool } = require("pg");

for (const key of ["DATABASE_URL", "SESSION_SECRET"]) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable ${key} (see .env.example)`);
    process.exit(1);
  }
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = express();

app.get("/health", (_request, response) => response.send("ok"));

app.get("/", async (_request, response) => {
  await pool.query("create table if not exists visits (id serial primary key, at timestamptz default now())");
  await pool.query("insert into visits default values");
  const { rows } = await pool.query("select count(*)::int as visits from visits");
  const visits = rows[0].visits;
  // Signed with SESSION_SECRET, to show a generated secret reached the app.
  const signature = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(String(visits)).digest("hex");
  response.json({ message: "Hello from the Lift demo", visits, signature: signature.slice(0, 12), admin: process.env.ADMIN_EMAIL ?? null });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Listening on port ${port}`));
