import { connection, NextResponse } from "next/server";
import { executeQuery } from "@/app/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type TopYearRow = RowDataPacket & {
  release_year: number;
  sum_total_gross: number | string | null;
};

export async function GET() {
  await connection();

  try {
    const topYears = await executeQuery<TopYearRow>(
      "SELECT YEAR(release_date) AS release_year, SUM(total_gross) AS sum_total_gross FROM topopening WHERE release_date IS NOT NULL AND total_gross IS NOT NULL GROUP BY YEAR(release_date) ORDER BY sum_total_gross DESC LIMIT 10",
    );

    return NextResponse.json(topYears);
  } catch {
    return NextResponse.json(
      { message: "Unable to fetch top grossing years." },
      { status: 500 },
    );
  }
}
