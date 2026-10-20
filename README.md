# dar — Dubai Property Auctions

Demonstration of the dar buyer, seller and operator workflows. Listings, bids and case files are fictional. Integrations are simulated.

One process uses one database. `lib/db.ts` reads `DB_PROVIDER` and opens either SQL Server or MongoDB, never both.

## Local SQL Server

SQL Server Express is the localhost target. The app signs in with Windows authentication through ODBC Driver 17 and defaults to `localhost\SQLEXPRESS`. Leave `MSSQL_SERVER` unset unless the instance name is different.

```bash
npm run dev
```

Open http://localhost:3000. The first request creates the `dar` database and seeds it.

## MongoDB prototype

MongoDB is already available on this machine at `mongodb://127.0.0.1:27017`.

```bash
npm run dev:mongo
```

That command sets `DB_PROVIDER=mongodb` for the dev server. The SQL Server database is not opened.

## Demo accounts

Password for every account: `demo1234`. Optional verification code: `248103`.

- Buyer: alex.chen@demo.com
- Seller: seller@demo.com
- Operator: operator@demo.com

The account menu can switch these demo roles. UAE Pass on the sign-in screen opens the buyer account.

## Checks

```bash
npm run db:check
npm run db:reseed
```

`db:reseed` clears and reloads the provider selected in `.env.local`.
