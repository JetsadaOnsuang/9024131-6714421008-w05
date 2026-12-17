"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

type AnnualGrossRow = {
  release_year: number;
  sum_total_gross: number | string | null;
};

const chartOptions: ChartOptions<"line"> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    intersect: false,
    mode: "index",
  },
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: (context) =>
          ` รายได้รวม: ${new Intl.NumberFormat("th-TH", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
          }).format(context.parsed.y ?? 0)}`,
      },
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      border: {
        display: false,
      },
      ticks: {
        color: "#8a8fa3",
        maxTicksLimit: 12,
      },
    },
    y: {
      beginAtZero: true,
      border: {
        display: false,
      },
      grid: {
        color: "#edf0f5",
      },
      ticks: {
        color: "#8a8fa3",
        callback: (value) => {
          const amount = Number(value);
          if (amount >= 1_000_000_000) {
            return `$${(amount / 1_000_000_000).toFixed(1)}B`;
          }
          if (amount >= 1_000_000) {
            return `$${(amount / 1_000_000).toFixed(0)}M`;
          }
          return `$${amount.toLocaleString("en-US")}`;
        },
      },
    },
  },
};

const initialData: ChartData<"line"> = {
  labels: [],
  datasets: [
    {
      label: "รายได้รวม",
      data: [],
      borderColor: "#40565b",
      backgroundColor: "#40565b",
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 4,
      pointBackgroundColor: "#fff",
      pointBorderColor: "#40565b",
      pointBorderWidth: 2,
      fill: false,
      tension: 0,
    },
  ],
};

export function LineChart01() {
  const [data, setData] = useState<ChartData<"line">>(initialData);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        const response = await fetch("/api/graph01", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to fetch annual grossing data.");
        }

        const rows: AnnualGrossRow[] = await response.json();
        setData({
          labels: rows.map((row) => String(row.release_year)),
          datasets: [
            {
              ...initialData.datasets[0],
              data: rows.map((row) => {
                const amount = Number(row.sum_total_gross);
                return Number.isFinite(amount) ? amount : 0;
              }),
            },
          ],
        });
        setStatus("ready");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        setStatus("error");
      }
    }

    void fetchData();
    return () => controller.abort();
  }, []);

  if (status === "loading") {
    return (
      <div className="chart-message" role="status">
        <span className="loading-dot" />
        กำลังโหลดข้อมูลจากฐานข้อมูล...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="chart-message chart-error" role="alert">
        <span className="status-icon">!</span>
        <span>
          ไม่สามารถโหลดกราฟได้ ตรวจสอบการเชื่อมต่อ MySQL และตาราง{" "}
          <code>topopening</code> แล้วลองรีเฟรชอีกครั้ง
        </span>
      </div>
    );
  }

  if (!data.labels?.length) {
    return (
      <div className="chart-message" role="status">
        ยังไม่มีข้อมูลสำหรับแสดงกราฟ
      </div>
    );
  }

  return <Line data={data} options={chartOptions} />;
}
