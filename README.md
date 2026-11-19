# lift-express-postgres

Lift's plan demo: an Express app that counts visits in Postgres. It needs `DATABASE_URL` and `SESSION_SECRET`, answers `/health`, and shows the visit count with a signature made from `SESSION_SECRET` on `/`.
