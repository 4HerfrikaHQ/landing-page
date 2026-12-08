import type { Course } from "@/app/[locale]/(website)/academy/_helpers";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import {
	Award,
	Download,
	GraduationCap,
	PlayCircle,
	Users,
} from "lucide-react";
import { type EnrolmentActivity, summarizeCourse } from "../_helpers";
import { CourseFunnel } from "./course-funnel";
import { LearnersTable } from "./learners-table";

export function CourseOverview({
	course,
	activities,
}: {
	course: Course;
	activities: EnrolmentActivity[];
}) {
	const summary = summarizeCourse(course, activities);

	return (
		<section className="grid gap-6">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<h2 className="font-heading text-xl font-semibold text-foreground">
					{course.title}
				</h2>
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

			<div className="grid gap-3">
				<h3 className="font-heading text-base font-semibold text-foreground">
					Where learners get to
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
