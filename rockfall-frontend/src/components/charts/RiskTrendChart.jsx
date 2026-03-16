import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

// Placeholder data — replace with API data in Phase 4
const mockData = [
  { day: 'Mon', low: 4, moderate: 2, high: 1, critical: 0 },
  { day: 'Tue', low: 3, moderate: 3, high: 2, critical: 0 },
  { day: 'Wed', low: 5, moderate: 1, high: 1, critical: 1 },
  { day: 'Thu', low: 4, moderate: 2, high: 0, critical: 0 },
  { day: 'Fri', low: 6, moderate: 3, high: 2, critical: 1 },
  { day: 'Sat', low: 3, moderate: 2, high: 3, critical: 0 },
  { day: 'Sun', low: 5, moderate: 1, high: 1, critical: 0 },
];

const RiskTrendChart = () => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={mockData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
      <XAxis dataKey="day" tick={{ fontSize: 12 }} />
      <YAxis tick={{ fontSize: 12 }} />
      <Tooltip />
      <Legend wrapperStyle={{ fontSize: 12 }} />
      <Line type="monotone" dataKey="low" stroke="#22c55e" strokeWidth={2} dot={false} />
      <Line type="monotone" dataKey="moderate" stroke="#f59e0b" strokeWidth={2} dot={false} />
      <Line type="monotone" dataKey="high" stroke="#ef4444" strokeWidth={2} dot={false} />
      <Line type="monotone" dataKey="critical" stroke="#7f1d1d" strokeWidth={2} dot={false} />
    </LineChart>
  </ResponsiveContainer>
);

export default RiskTrendChart;