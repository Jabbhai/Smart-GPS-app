'use client';
import {
  Bar,
  BarChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { dailyUserTrend, userTypeDistribution } from '@/lib/data';
import { Users, PieChart as PieChartIcon } from 'lucide-react';

const dailyUserTrendConfig = {
  users: {
    label: 'Users',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

const userTypeDistributionConfig = {
  dataUsers: { label: 'Data Users', color: 'hsl(var(--chart-1))' },
  vpnUsers: { label: 'VPN Users', color: 'hsl(var(--chart-4))' },
  wifiUsers: { label: 'WiFi Users', color: 'hsl(var(--chart-5))' },
} satisfies ChartConfig;

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function UserAnalyticsCharts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Daily User Detection Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={dailyUserTrendConfig}
            className="h-[250px] w-full"
          >
            <BarChart
              data={dailyUserTrend}
              margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
            >
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="users" fill="var(--color-users)" radius={8} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChartIcon
              className="text-primary"
            />
            User Type Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={userTypeDistributionConfig}
            className="h-[250px] w-full"
          >
            <PieChart>
              <Tooltip cursor={false} content={<ChartTooltipContent />} />
              <Pie
                data={userTypeDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                startAngle={90}
                endAngle={450}
                paddingAngle={2}
              >
                {userTypeDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
               <Legend
                content={({ payload }) => {
                  return (
                    <ul className="flex flex-col items-center justify-center gap-2 text-sm">
                      {payload?.map((entry, index) => (
                        <li key={`item-${index}`} className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }}/>
                          <span>{entry.value}: {(userTypeDistribution[index].value).toFixed(1)}%</span>
                        </li>
                      ))}
                    </ul>
                  );
                }}
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{paddingTop: '20px'}}
              />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
