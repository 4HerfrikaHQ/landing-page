import { getCourses } from "@/app/[locale]/(website)/academy/_content";
import { currentDbUser } from "@/src/auth";
import { unauthorized } from "next/navigation";
import { cohortReport, reportDate, summarizeCourse, toCsv } from "../_helpers";
import { getAcademyActivity } from "../_queries";

export async function GET(request: Request) {
	const user = await currentDbUser();
	if (user.role !== "super_admin") unauthorized();

	const uid = new URL(request.url).searchParams.get("course");
	const course = (await getCourses()).find((item) => item.uid === uid);
	if (!course) return new Response("Course not found", { status: 404 });

	const activities = (await getAcademyActivity()).byCourse.get(course.id) ?? [];
	const now = new Date();
	const csv = toCsv(
		cohortReport(course, summarizeCourse(course, activities), now),
	);

	return new Response(csv, {
		headers: {
			"content-type": "text/csv; charset=utf-8",
			"content-disposition": `attachment; filename="${course.uid}-cohort-report-${reportDate(now)}.csv"`,
			"cache-control": "no-store",
		},
	});
}
