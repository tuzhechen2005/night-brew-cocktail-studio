/** Runtime bindings supplied by Cloudflare Workers and the Sites preview. */
interface Fetcher {
  fetch(input: Request): Promise<Response>;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(columnName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  raw<T = unknown[]>(options?: { columnNames?: boolean }): Promise<T[]>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(
    statements: D1PreparedStatement[],
  ): Promise<Array<{ results: T[]; success: boolean }>>;
}

declare module "cloudflare:workers" {
  export const env: { DB?: D1Database };
}
