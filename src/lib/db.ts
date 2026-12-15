import mysql, { type Pool } from "mysql2/promise";

// Pool único por processo: evita abrir uma conexão nova a cada requisição
// (o que permitia esgotar o MySQL com poucas requisições simultâneas).
const globalForDb = globalThis as unknown as { mysqlPool?: Pool };

// No MySQL 8 (caching_sha2_password), o primeiro login de cada usuário sem TLS
// precisa da chave pública do servidor. Só aceitamos buscá-la quando o banco
// está na mesma máquina (loopback), onde ninguém consegue interceptar a conexão.
// Para um banco remoto, configure TLS (opção `ssl`) em vez disso.
const LOOPBACK_HOSTS = new Set(["127.0.0.1", "::1", "localhost"]);
const dbHost = process.env.DB_HOST ?? "localhost";

function createPool(): Pool {
  return mysql.createPool({
    host: dbHost,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 100,
    connectTimeout: 10_000,
    enableKeepAlive: true,
    // Nunca permitir múltiplos comandos SQL em uma única chamada.
    multipleStatements: false,
    allowPublicKeyRetrieval: LOOPBACK_HOSTS.has(dbHost),
  });
}

const pool = globalForDb.mysqlPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.mysqlPool = pool;

export async function query<T>(
  sql: string,
  params: (string | number | null)[]
): Promise<T> {
  const [results] = await pool.execute(sql, params);
  return results as T;
}
