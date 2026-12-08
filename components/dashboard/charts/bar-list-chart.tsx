"use client";

import {
	Bar,
	BarChart,
	CartesianGrid,
	LabelList,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { ChartEmpty } from "./chart-empty";
import { CHART_COLOR, TOOLTIP_PROPS } from "./chart-theme";

export type BarListItem = { label: string; value: number };

const ROW_HEIGHT = 32;

export function BarListChart({
	data,
	valueLabel,
	emptyText,
	labelWidth = 80,
}: {
	data: BarListItem[];
	valueLabel: string;
	emptyText: string;
	labelWidth?: number;
}) {
	if (data.length === 0) return <ChartEmpty text={emptyText} />;

	return (
		<div className="w-full" style={{ height: data.length * ROW_HEIGHT + 16 }}>
			<ResponsiveContainer width="100%" height="100%">
				<BarChart
					data={data}
					layout="vertical"
					margin={{ top: 0, right: 32, left: 8, bottom: 0 }}
					barCategoryGap={6}
				>
					<CartesianGrid
						strokeDasharray="3 3"
						stroke="#e5e5e5"
						horizontal={false}
					/>
					<XAxis type="number" hide allowDecimals={false} />
					<YAxis
						type="category"
						dataKey="label"
						width={labelWidth}
						tick={{ fontSize: 12, fill: "#555" }}
						tickLine={false}
						axisLine={false}
					/>
					<Tooltip
						{...TOOLTIP_PROPS}
						cursor={{ fill: CHART_COLOR, fillOpacity: 0.06 }}
						formatter={(value) => [value, valueLabel]}
					/>
					<Bar
						dataKey="value"
						fill={CHART_COLOR}
						radius={[0, 6, 6, 0]}
						minPointSize={2}
					>
						<LabelList
							dataKey="value"
							position="right"
							fontSize={12}
							fill="#555"
						/>
					</Bar>
				</BarChart>
			</ResponsiveContainer>
		</div>
	);
}
