import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Point = { label: string; probability: number }

/** Chance of rain per day; `highlight` marks the selected day by label. */
export function ProbabilityChart({ data, height = 220, color = '#60A5FA', highlight }: { data: Point[]; height?: number; color?: string; highlight?: string }) {
  const rows = data.map((d) => ({ ...d, pct: Math.round(d.probability * 100) }))
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 10, right: 8, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1F2630" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#5B6575', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={36} />
          <YAxis domain={[0, 100]} tick={{ fill: '#5B6575', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
          <Tooltip
            cursor={{ stroke: '#2A3341' }}
            contentStyle={{ background: '#181D28', border: '1px solid #2A3341', borderRadius: 10, fontSize: 12, color: '#E6EAF0' }}
            labelStyle={{ color: '#8B95A5', marginBottom: 4 }}
            formatter={(v) => [`${v}%`, 'Chance of rain']}
          />
          {highlight && <ReferenceLine x={highlight} stroke="#22C55E" strokeDasharray="4 3" label={{ value: 'Your day', position: 'insideTopRight', fill: '#22C55E', fontSize: 11 }} />}
          <Area type="monotone" dataKey="pct" stroke={color} strokeWidth={2} fill="url(#chartFill)" dot={false} activeDot={{ r: 4, fill: color, stroke: '#0B0E14', strokeWidth: 2 }} isAnimationActive animationDuration={600} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
