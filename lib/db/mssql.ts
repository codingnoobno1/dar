import type { Collection } from "@/lib/db/collections";
import { COLLECTIONS, indexKeys } from "@/lib/db/collections";
import type { DocStore } from "@/lib/db/store";

type SqlModule = typeof import("mssql");

const globalSql = globalThis as unknown as { __darMssql?: import("mssql").ConnectionPool };

function serverName() {
  return process.env.MSSQL_SERVER || "localhost\\SQLEXPRESS";
}

function databaseName() {
  const name = process.env.MSSQL_DATABASE || "dar";
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error("MSSQL_DATABASE may contain only letters, numbers, and underscore.");
  }
  return name;
}

function connectionString(database: string) {
  if (process.env.MSSQL_CONNECTION_STRING && database === databaseName()) {
    return process.env.MSSQL_CONNECTION_STRING;
  }
  const driver = process.env.MSSQL_ODBC_DRIVER || "ODBC Driver 17 for SQL Server";
  return `Driver={${driver}};Server=${serverName()};Database=${database};Trusted_Connection=Yes;TrustServerCertificate=Yes;`;
}

async function open(sql: SqlModule, database: string) {
  const pool = new sql.ConnectionPool({
    connectionString: connectionString(database),
    driver: "msnodesqlv8",
  });
  return pool.connect();
}

export async function createMssqlStore(): Promise<DocStore> {
  const sql = (await import("mssql/msnodesqlv8")).default as SqlModule;
  const master = await open(sql, "master");
  const database = databaseName();
  await master.request().query(`IF DB_ID(N'${database}') IS NULL CREATE DATABASE [${database}];`);
  await master.close();

  if (!globalSql.__darMssql?.connected) {
    globalSql.__darMssql = await open(sql, databaseName());
  }
  const pool = globalSql.__darMssql;

  return {
    provider: "mssql",
    async init() {
      for (const name of Object.keys(COLLECTIONS) as Collection[]) {
        const table = COLLECTIONS[name].table;
        await pool.request().query(`
          IF OBJECT_ID(N'dbo.${table}', N'U') IS NULL
          BEGIN
            CREATE TABLE dbo.${table} (
              id NVARCHAR(80) NOT NULL CONSTRAINT PK_${table} PRIMARY KEY,
              k1 NVARCHAR(256) NULL,
              k2 NVARCHAR(256) NULL,
              doc NVARCHAR(MAX) NOT NULL
            );
            CREATE INDEX IX_${table}_k1 ON dbo.${table}(k1);
            CREATE INDEX IX_${table}_k2 ON dbo.${table}(k2);
          END
        `);
      }
    },
    async list(collection) {
      const table = COLLECTIONS[collection].table;
      const result = await pool.request().query(`SELECT doc FROM dbo.${table}`);
      return result.recordset.map((row) => JSON.parse(String(row.doc)));
    },
    async get(collection, id) {
      const table = COLLECTIONS[collection].table;
      const result = await pool.request().input("id", sql.NVarChar(80), id).query(`SELECT doc FROM dbo.${table} WHERE id = @id`);
      const row = result.recordset[0];
      return row ? JSON.parse(String(row.doc)) : null;
    },
    async by(collection, slot, value) {
      const table = COLLECTIONS[collection].table;
      const result = await pool
        .request()
        .input("value", sql.NVarChar(256), value)
        .query(`SELECT doc FROM dbo.${table} WHERE ${slot} = @value`);
      return result.recordset.map((row) => JSON.parse(String(row.doc)));
    },
    async upsert(collection, doc) {
      const table = COLLECTIONS[collection].table;
      const keys = indexKeys(collection, doc as { id: string } & Record<string, unknown>);
      await pool
        .request()
        .input("id", sql.NVarChar(80), doc.id)
        .input("k1", sql.NVarChar(256), keys.k1)
        .input("k2", sql.NVarChar(256), keys.k2)
        .input("doc", sql.NVarChar(sql.MAX), JSON.stringify(doc))
        .query(`
          MERGE dbo.${table} AS target
          USING (SELECT @id AS id) AS source
          ON target.id = source.id
          WHEN MATCHED THEN UPDATE SET k1 = @k1, k2 = @k2, doc = @doc
          WHEN NOT MATCHED THEN INSERT (id, k1, k2, doc) VALUES (@id, @k1, @k2, @doc);
        `);
    },
    async remove(collection, id) {
      const table = COLLECTIONS[collection].table;
      await pool.request().input("id", sql.NVarChar(80), id).query(`DELETE FROM dbo.${table} WHERE id = @id`);
    },
    async clear(collection) {
      const table = COLLECTIONS[collection].table;
      await pool.request().query(`DELETE FROM dbo.${table}`);
    },
    async count(collection) {
      const table = COLLECTIONS[collection].table;
      const result = await pool.request().query(`SELECT COUNT(*) AS total FROM dbo.${table}`);
      return Number(result.recordset[0]?.total ?? 0);
    },
    async close() {
      if (globalSql.__darMssql) {
        await globalSql.__darMssql.close();
        globalSql.__darMssql = undefined;
      }
    },
  };
}
