import { connection, NextResponse } from "next/server";
import { executeQuery } from "@/app/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type AnnualGrossRow = RowDataPacket & {
  release_year: number;
  sum_total_gross: number | string | null;
};

export async function GET() {
  await connection();

  try {
    const annualGross = await executeQuery<AnnualGrossRow>(
      "SELECT YEAR(release_date) AS release_year, SUM(total_gross) AS sum_total_gross FROM topopening GROUP BY YEAR(release_date) ORDER BY YEAR(release_date)",
    );

    return NextResponse.json(annualGross);
  } catch {
    return NextResponse.json(
      { message: "Unable to fetch annual grossing data." },
      { status: 500 },
    );
  }
}
