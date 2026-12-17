import { connection, NextResponse } from "next/server";
import { executeQuery } from "@/app/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type DecadeGrossRow = RowDataPacket & {
  decade: number;
  sum_total_gross: number | string | null;
};

export async function GET() {
  await connection();

  try {
    const decadeGross = await executeQuery<DecadeGrossRow>(
      "SELECT FLOOR(YEAR(release_date) / 10) * 10 AS decade, SUM(total_gross) AS sum_total_gross FROM topopening WHERE release_date IS NOT NULL AND total_gross IS NOT NULL GROUP BY FLOOR(YEAR(release_date) / 10) ORDER BY decade",
    );

    return NextResponse.json(decadeGross);
  } catch {
    return NextResponse.json(
      { message: "Unable to fetch decade grossing data." },
      { status: 500 },
    );
  }
}
