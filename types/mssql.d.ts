declare module "mssql" {
  export class ConnectionPool {
    connected: boolean;
    constructor(config: { connectionString: string; driver?: string });
    connect(): Promise<ConnectionPool>;
    close(): Promise<void>;
    request(): SqlRequest;
  }
  export interface SqlRequest {
    input(name: string, type: unknown, value: unknown): SqlRequest;
    query(statement: string): Promise<{ recordset: Array<Record<string, unknown>> }>;
  }
  export function NVarChar(length: number): unknown;
  export const MAX: number;
}

declare module "mssql/msnodesqlv8" {
  import * as sql from "mssql";
  export default sql;
}
