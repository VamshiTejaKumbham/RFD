import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

// Placeholder data — replace with API data in Phase 4
const mockData = [
  { month: 'Sep', rockfall: 2, near_miss: 4, false_alarm: 1 },
  { month: 'Oct', rockfall: 1, near_miss: 3, false_alarm: 2 },
  { month: 'Nov', rockfall: 3, near_miss: 5, false_alarm: 0 },
  { month: 'Dec', rockfall: 0, near_miss: 2, false_alarm: 3 },
  { month: 'Jan', rockfall: 2, near_miss: 1, false_alarm: 1 },
  { month: 'Feb', rockfall: 1, near_miss: 3, false_alarm: 2 },
];

const IncidentChart = () => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={mockData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
      <YAxis tick={{ fontSize: 12 }} />
      <Tooltip />
      <Legend wrapperStyle={{ fontSize: 12 }} />
      <Bar dataKey="rockfall" fill="#ef4444" radius={[4, 4, 0, 0]} />
      <Bar dataKey="near_miss" fill="#f59e0b" radius={[4, 4, 0, 0]} />
      <Bar dataKey="false_alarm" fill="#94a3b8" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

export default IncidentChart;