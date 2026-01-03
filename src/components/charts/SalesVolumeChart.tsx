import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SalesDataPoint {
    month: string;
    volume: number;
    count: number;
}

interface SalesVolumeChartProps {
    data: SalesDataPoint[];
    title?: string;
}

export default function SalesVolumeChart({ data, title }: SalesVolumeChartProps) {
    const formatPrice = (value: number) => {
        if (value >= 1000000) return `₵${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `₵${(value / 1000).toFixed(0)}K`;
        return `₵${value}`;
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            {title && <h3 className="font-bold text-navy-900 mb-4">{title}</h3>}
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                        dataKey="month"
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        yAxisId="left"
                        tickFormatter={formatPrice}
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                    />
                    <Tooltip
                        formatter={(value: any, name: any) => {
                            if (name === 'volume') return [formatPrice(value), 'Sales Volume'];
                            return [value, 'Properties Sold'];
                        }}
                        contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '8px 12px'
                        }}
                    />
                    <Legend />
                    <Bar yAxisId="left" dataKey="volume" fill="#D4AF37" name="Sales Volume" radius={[8, 8, 0, 0]} />
                    <Bar yAxisId="right" dataKey="count" fill="#1e293b" name="Count" radius={[8, 8, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
