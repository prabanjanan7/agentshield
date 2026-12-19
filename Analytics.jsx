import React from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, Stats, week } from "./ui";
export default function Analytics({ d }) {
  return (
    <>
      <Stats d={d} />
      <Card className="mt-5">
        <h2>Payments allowed · Last 7 days (₹)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={week(d.transactions)} margin={{ top: 25 }}>
            <CartesianGrid vertical={false} stroke="#edf1f7" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="total"
              name="Approved spend"
              fill="#2563eb"
              radius={[7, 7, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </>
  );
}
