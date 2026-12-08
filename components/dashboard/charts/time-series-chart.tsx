"use client";

import { useId } from "react";
import {
	Area,
	AreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { ChartEmpty } from "./chart-empty";
import { AXIS_TICK, CHART_COLOR, TOOLTIP_PROPS } from "./chart-theme";

export type TimeSeriesPoint = { label: string; value: number };

export function TimeSeriesChart({
	data,
	valueLabel,
	emptyText,
	curve = "monotone",
}: {
	data: TimeSeriesPoint[];
	valueLabel: string;
	emptyText: string;
	curve?: "monotone" | "stepAfter";
}) {
	const fillId = useId();
	if (data.length === 0) return <ChartEmpty text={emptyText} />;

	return (
		<div className="h-56 w-full">
			<ResponsiveContainer width="100%" height="100%">
				<AreaChart
					data={data}
					margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
				>
					<defs>
						<linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" stopColor={CHART_COLOR} stopOpacity={0.25} />
							<stop offset="100%" stopColor={CHART_COLOR} stopOpacity={0} />
						</linearGradient>
					</defs>
					<CartesianGrid
						strokeDasharray="3 3"
						stroke="#e5e5e5"
						vertical={false}
					/>
					<XAxis
						dataKey="label"
						tick={AXIS_TICK}
						tickLine={false}
						axisLine={false}
						interval="preserveStartEnd"
						minTickGap={24}
					/>
					<YAxis
						allowDecimals={false}
						width={32}
						tick={AXIS_TICK}
						tickLine={false}
						axisLine={false}
					/>
					<Tooltip
						{...TOOLTIP_PROPS}
						cursor={{ stroke: CHART_COLOR, strokeOpacity: 0.2 }}
						formatter={(value) => [value, valueLabel]}
					/>
					<Area
						type={curve}
						dataKey="value"
						stroke={CHART_COLOR}
						strokeWidth={2}
						fill={`url(#${fillId})`}
					/>
				</AreaChart>
			</ResponsiveContainer>
		</div>
	);
}
