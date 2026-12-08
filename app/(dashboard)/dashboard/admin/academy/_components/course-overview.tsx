import type { Course } from "@/app/[locale]/(website)/academy/_helpers";
import { BarListChart } from "@/components/dashboard/charts/bar-list-chart";
import { TimeSeriesChart } from "@/components/dashboard/charts/time-series-chart";
import { DataCard } from "@/components/dashboard/data-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import {
	Award,
	Download,
	GraduationCap,
	PlayCircle,
	Users,
} from "lucide-react";
import {
	type EnrolmentActivity,
	enrolmentSeries,
	funnelSteps,
	summarizeCourse,
} from "../_helpers";
import { CourseFunnel } from "./course-funnel";
import { LearnersTable } from "./learners-table";

function HiddenTestsNote({ count }: { count: number }) {
	if (count === 0) return null;
	const accounts = count === 1 ? "account" : "accounts";
	return (
		<p className="mt-1 text-sm text-muted-foreground">
			{count} test {accounts} hidden from these numbers.
		</p>
	);
}

export function CourseOverview({
	course,
	activities,
	hiddenTests,
}: {
	course: Course;
	activities: EnrolmentActivity[];
	hiddenTests: number;
}) {
	const summary = summarizeCourse(course, activities);

	return (
		<section className="grid gap-6">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="font-heading text-xl font-semibold text-foreground">
						{course.title}
					</h2>
					<HiddenTestsNote count={hiddenTests} />
				</div>
				<Button
					href={`/dashboard/admin/academy/report?course=${course.uid}`}
					isExternal
					variant="outline"
					size="sm"
					className="gap-2"
				>
					<Download aria-hidden="true" className="size-4" />
					Cohort report (CSV)
				</Button>
			</div>

			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				<StatCard icon={Users} label="Enrolled" value={summary.enrolled} />
				<StatCard
					icon={PlayCircle}
					label="Started a lesson"
					value={summary.started}
				/>
				<StatCard
					icon={GraduationCap}
					label="Finished the course"
					value={summary.finished}
				/>
				<StatCard
					icon={Award}
					label="Certificates issued"
					value={summary.certificates}
				/>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<DataCard className="p-5">
					<h3 className="mb-4 font-heading text-base font-semibold text-foreground">
						Enrolments over time
					</h3>
					<TimeSeriesChart
						data={enrolmentSeries(activities, new Date())}
						valueLabel="Learners enrolled"
						emptyText="No enrolments yet."
						curve="stepAfter"
					/>
				</DataCard>
				<DataCard className="p-5">
					<h3 className="mb-4 font-heading text-base font-semibold text-foreground">
						How far learners get
					</h3>
					<BarListChart
						data={funnelSteps(summary)}
						valueLabel="Learners"
						emptyText="No learners yet."
					/>
				</DataCard>
			</div>

			<div className="grid gap-3">
				<h3 className="font-heading text-base font-semibold text-foreground">
					Lesson by lesson
				</h3>
				<CourseFunnel summary={summary} />
			</div>

			<div className="grid gap-3">
				<h3 className="font-heading text-base font-semibold text-foreground">
					Learners
				</h3>
				<LearnersTable course={course} activities={activities} />
			</div>
		</section>
	);
}
