import { getCourses } from "@/app/[locale]/(website)/academy/_content";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { currentDbUser } from "@/src/auth";
import { GraduationCap } from "lucide-react";
import { unauthorized } from "next/navigation";
import { CourseOverview } from "./_components/course-overview";
import { getAcademyActivity } from "./_queries";

async function Courses() {
	const [courses, activity] = await Promise.all([
		getCourses(),
		getAcademyActivity(),
	]);

	if (courses.length === 0) {
		return (
			<EmptyState
				icon={GraduationCap}
				title="No courses published"
				description="Publish a course in Prismic and its learners will show up here."
			/>
		);
	}

	return (
		<div className="grid gap-12">
			{courses.map((course) => (
				<CourseOverview
					key={course.id}
					course={course}
					activities={activity.byCourse.get(course.id) ?? []}
					hiddenTests={activity.hiddenTests.get(course.id) ?? 0}
				/>
			))}
		</div>
	);
}

export default async function AcademyLearnersPage() {
	const user = await currentDbUser();
	if (user.role !== "super_admin") unauthorized();

	return (
		<div>
			<PageHeader
				title="Academy learners"
				subtitle="Who has enrolled, how far they have got, and the cohort report for course partners."
			/>
			<Courses />
		</div>
	);
}
