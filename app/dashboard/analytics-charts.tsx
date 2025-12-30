'use client';

import {
  Bar,
  BarChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { earningsData } from '@/lib/data';

const earningsChartConfig = {
  earnings: {
    label: 'Earnings ($)',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const usersChartConfig = {
  users: {
    label: 'Users',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export function AnalyticsCharts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Earnings Over Time</CardTitle>
          <CardDescription>
            Your earnings for the last 10 months.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={earningsChartConfig}
            className="h-[250px] w-full"
          >
            <LineChart
              data={earningsData}
              margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
            >
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Line
                type="monotone"
                dataKey="earnings"
                stroke="var(--color-earnings)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>User Growth</CardTitle>
          <CardDescription>
            Number of active users over the last 10 months.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={usersChartConfig}
            className="h-[250px] w-full"
          >
            <BarChart
              data={earningsData}
              margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
            >
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="users" fill="var(--color-users)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
