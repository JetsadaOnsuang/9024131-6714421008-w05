import { BarChart02 } from "@/components/bar-chart-02";
import { DoughnutChart03 } from "@/components/doughnut-chart-03";
import { LineChart01 } from "@/components/line-chart-01";

export default function Dashboard() {
  return (
    <main className="dashboard">
      <section className="chart-grid" aria-label="กราฟรายได้ภาพยนตร์">
        <article className="chart-panel chart-panel-wide">
          <h1>รายได้รวมตามปีที่เข้าฉาย</h1>
          <div className="chart-container chart-line">
            <LineChart01 />
          </div>
        </article>
        <article className="chart-panel">
          <h2>10 ปีที่รายได้รวมสูงสุด</h2>
          <div className="chart-container">
            <BarChart02 />
          </div>
        </article>
        <article className="chart-panel">
          <h2>สัดส่วนรายได้ตามทศวรรษ</h2>
          <div className="chart-container">
            <DoughnutChart03 />
          </div>
        </article>
      </section>
    </main>
  );
}
