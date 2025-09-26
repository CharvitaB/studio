"use client";

import { Bar, BarChart, Label, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { useTheme } from 'next-themes';
import { useMemo } from 'react';

const chartData = [
  {
    name: 'BMI',
    underweight: 18.5,
    normal: 24.9 - 18.5,
    overweight: 29.9 - 24.9,
    obesity: 40 - 29.9,
  },
];

const categoryRanges = [
  { name: 'Underweight', value: 18.5, color: 'hsl(var(--chart-1))' },
  { name: 'Normal', value: 25, color: 'hsl(var(--chart-2))' },
  { name: 'Overweight', value: 30, color: 'hsl(var(--chart-3))' },
  { name: 'Obesity', value: 40, color: 'hsl(var(--chart-4))' },
];

export function BmiChart({ bmiValue }: { bmiValue: number }) {
  const { resolvedTheme } = useTheme();

  // Re-render chart on theme change to update text colors
  const tickColor = useMemo(() => {
    return resolvedTheme === 'dark' ? '#888' : '#666';
  }, [resolvedTheme]);

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 40, right: 30, left: 0, bottom: 20 }}
          barCategoryGap={0}
        >
          <XAxis 
            type="number" 
            domain={[15, 40]} 
            ticks={[15, 18.5, 25, 30, 40]} 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: tickColor, fontSize: 12 }}
          />
          <YAxis type="category" dataKey="name" hide />

          <Bar dataKey="underweight" stackId="a" fill="hsl(var(--chart-1))" background={false} />
          <Bar dataKey="normal" stackId="a" fill="hsl(var(--chart-2))" />
          <Bar dataKey="overweight" stackId="a" fill="hsl(var(--chart-3))" />
          <Bar dataKey="obesity" stackId="a" fill="hsl(var(--chart-4))" />
          
          {categoryRanges.map((range) => (
            <ReferenceLine 
              key={range.name} 
              x={range.value} 
              stroke="hsl(var(--background))" 
              strokeWidth={2}
              strokeDasharray="3 3"
            >
              <Label 
                value={range.name} 
                position="insideTop" 
                offset={-35}
                fill={tickColor} 
                fontSize="12"
                style={{ textAnchor: 'middle' }}
              />
            </ReferenceLine>
          ))}

          <ReferenceLine 
            x={bmiValue} 
            stroke="hsl(var(--primary))" 
            strokeWidth={3}
            ifOverflow="extendDomain"
          >
            <Label 
              position="top" 
              fill="hsl(var(--primary))"
              fontSize="14"
              fontWeight="bold"
            >
              Your BMI: {bmiValue.toFixed(1)}
            </Label>
          </ReferenceLine>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
