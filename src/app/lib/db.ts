import mysql, { type ExecuteValues, type RowDataPacket } from "mysql2/promise";

const mysqlPool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function executeQuery<T extends RowDataPacket>(
  query: string,
  values?: ExecuteValues[],
): Promise<T[]> {
  try {
    const [rows] = await mysqlPool.execute<T[]>(query, values);
    return rows;
  } catch (error) {
    console.error("Database query error:", error);
    throw new Error("Failed to execute database query.");
  }
}
