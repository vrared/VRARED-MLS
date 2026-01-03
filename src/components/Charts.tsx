import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
    label: string;
    value: string | number;
    change?: number;
    trend?: 'up' | 'down' | 'neutral';
    icon?: React.ReactNode;
    color?: 'blue' | 'green' | 'gold' | 'red' | 'purple';
    format?: 'currency' | 'number' | 'percentage';
}

export default function StatCard({
    label,
    value,
    change,
    trend,
    icon,
    color = 'blue',
    format
}: StatCardProps) {
    const colorClasses = {
        blue: 'bg-blue-50 border-blue-200 text-blue-700',
        green: 'bg-green-50 border-green-200 text-green-700',
        gold: 'bg-gold-50 border-gold-200 text-gold-700',
        red: 'bg-red-50 border-red-200 text-red-700',
        purple: 'bg-purple-50 border-purple-200 text-purple-700'
    };

    const getTrendIcon = () => {
        if (!trend) return null;

        const iconClass = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600';

        return trend === 'up' ? (
            <TrendingUp className={`w-4 h-4 ${iconClass}`} />
        ) : trend === 'down' ? (
            <TrendingDown className={`w-4 h-4 ${iconClass}`} />
        ) : (
            <Minus className={`w-4 h-4 ${iconClass}`} />
        );
    };

    const formatValue = (val: string | number) => {
        if (typeof val === 'string') return val;

        switch (format) {
            case 'currency':
                return `GH¢${val.toLocaleString()}`;
            case 'percentage':
                return `${val}%`;
            case 'number':
            default:
                return val.toLocaleString();
        }
    };

    return (
        <div className={`rounded-xl border-2 p-6 ${colorClasses[color]}`}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium opacity-80 mb-1">{label}</p>
                    <p className="text-3xl font-bold">{formatValue(value)}</p>

                    {change !== undefined && (
                        <div className="flex items-center gap-1 mt-2">
                            {getTrendIcon()}
                            <span className={`text-sm font-semibold ${trend === 'up' ? 'text-green-600' :
                                    trend === 'down' ? 'text-red-600' :
                                        'text-gray-600'
                                }`}>
                                {Math.abs(change)}%
                            </span>
                            <span className="text-xs opacity-70">vs last month</span>
                        </div>
                    )}
                </div>

                {icon && (
                    <div className="p-3 bg-white/50 rounded-lg">
                        {icon}
                    </div>
                )}
            </div>
        </div>
    );
}

interface BarChartProps {
    data: { label: string; value: number; color?: string }[];
    height?: number;
    showValues?: boolean;
}

export function BarChart({ data, height = 300, showValues = true }: BarChartProps) {
    const maxValue = Math.max(...data.map(d => d.value));

    return (
        <div className="space-y-3">
            {data.map((item, index) => {
                const percentage = (item.value / maxValue) * 100;
                const barColor = item.color || 'bg-gold-500';

                return (
                    <div key={index} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-gray-700">{item.label}</span>
                            {showValues && (
                                <span className="text-gray-600">{item.value.toLocaleString()}</span>
                            )}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                            <div
                                className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

interface LineChartProps {
    data: { label: string; value: number }[];
    color?: string;
    height?: number;
}

export function LineChart({ data, color = '#EAB308', height = 200 }: LineChartProps) {
    const maxValue = Math.max(...data.map(d => d.value));
    const points = data.map((item, index) => {
        const x = (index / (data.length - 1)) * 100;
        const y = 100 - ((item.value / maxValue) * 100);
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="space-y-4">
            <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                style={{ height: `${height}px` }}
                className="w-full"
            >
                {/* Grid lines */}
                {[0, 25, 50, 75, 100].map(y => (
                    <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="100"
                        y2={y}
                        stroke="#e5e7eb"
                        strokeWidth="0.2"
                    />
                ))}

                {/* Area fill */}
                <polygon
                    points={`0,100 ${points} 100,100`}
                    fill={color}
                    opacity="0.1"
                />

                {/* Line */}
                <polyline
                    points={points}
                    fill="none"
                    stroke={color}
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Dots */}
                {data.map((item, index) => {
                    const x = (index / (data.length - 1)) * 100;
                    const y = 100 - ((item.value / maxValue) * 100);
                    return (
                        <circle
                            key={index}
                            cx={x}
                            cy={y}
                            r="1.5"
                            fill={color}
                        />
                    );
                })}
            </svg>

            {/* Labels */}
            <div className="flex justify-between text-xs text-gray-600">
                {data.map((item, index) => (
                    <span key={index}>{item.label}</span>
                ))}
            </div>
        </div>
    );
}

interface PieChartProps {
    data: { label: string; value: number; color: string }[];
    size?: number;
}

export function PieChart({ data, size = 200 }: PieChartProps) {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;

    const slices = data.map(item => {
        const percentage = (item.value / total) * 100;
        const angle = (item.value / total) * 360;
        const startAngle = currentAngle;
        currentAngle += angle;

        return {
            ...item,
            percentage,
            startAngle,
            endAngle: currentAngle
        };
    });

    const createArc = (startAngle: number, endAngle: number) => {
        const start = polarToCartesian(size / 2, size / 2, size / 3, endAngle);
        const end = polarToCartesian(size / 2, size / 2, size / 3, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

        return [
            'M', size / 2, size / 2,
            'L', start.x, start.y,
            'A', size / 3, size / 3, 0, largeArcFlag, 0, end.x, end.y,
            'Z'
        ].join(' ');
    };

    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    };

    return (
        <div className="flex items-center gap-8">
            <svg width={size} height={size}>
                {slices.map((slice, index) => (
                    <path
                        key={index}
                        d={createArc(slice.startAngle, slice.endAngle)}
                        fill={slice.color}
                        stroke="#fff"
                        strokeWidth="2"
                    />
                ))}
            </svg>

            <div className="space-y-2 flex-1">
                {slices.map((slice, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: slice.color }}
                            />
                            <span className="text-gray-700">{slice.label}</span>
                        </div>
                        <span className="font-semibold text-gray-900">
                            {slice.percentage.toFixed(1)}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

interface FunnelChartProps {
    data: { stage: string; count: number; percentage: number }[];
}

export function FunnelChart({ data }: FunnelChartProps) {
    const maxCount = Math.max(...data.map(d => d.count));

    return (
        <div className="space-y-2">
            {data.map((item, index) => {
                const width = (item.count / maxCount) * 100;
                const colors = [
                    'bg-purple-500',
                    'bg-blue-500',
                    'bg-cyan-500',
                    'bg-green-500',
                    'bg-gold-500',
                    'bg-orange-500'
                ];

                return (
                    <div key={index} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-gray-700">{item.stage}</span>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-600">{item.count}</span>
                                <span className="text-gray-500">({item.percentage}%)</span>
                            </div>
                        </div>
                        <div className="flex justify-center">
                            <div
                                className={`h-12 ${colors[index]} rounded-lg transition-all duration-500 flex items-center justify-center text-white font-semibold text-sm shadow-lg`}
                                style={{ width: `${width}%` }}
                            >
                                {item.count > 0 && item.stage}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
