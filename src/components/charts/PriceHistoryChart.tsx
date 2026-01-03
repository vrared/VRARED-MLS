import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface PriceDataPoint {
    date: string;
    price: number;
}

interface PriceHistoryChartProps {
    data: PriceDataPoint[];
    title?: string;
}

export default function PriceHistoryChart({ data, title }: PriceHistoryChartProps) {
    const formatPrice = (value: number) => {
        return `₵${(value / 1000).toFixed(0)}K`;
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            {title && <h3 className="font-bold text-navy-900 mb-4">{title}</h3>}
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                        dataKey="date"
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        tickFormatter={formatPrice}
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                    />
                    <Tooltip
                        formatter={(value: any) => [`₵${value.toLocaleString()}`, 'Price']}
                        contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '8px 12px'
                        }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="price"
                        stroke="#D4AF37"
                        strokeWidth={2}
                        dot={{ fill: '#D4AF37', r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
