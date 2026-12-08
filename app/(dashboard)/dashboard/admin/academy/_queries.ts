import "server-only";
import { db } from "@/src/db";
import {
	certificates,
	enrolments,
	learners,
	lessonProgress,
	quizAttempts,
	taskSubmissions,
} from "@/src/db/schema/tables";
import { asc, desc, eq, isNull, sql } from "drizzle-orm";
import type { EnrolmentActivity } from "./_helpers";

function latest(dates: Array<Date | null>) {
	const times = dates.flatMap((date) => (date ? [date.getTime()] : []));
	return times.length === 0 ? null : new Date(Math.max(...times));
}

export async function getAcademyActivity() {
	const [rows, progress, attempts, tasks, issued] = await Promise.all([
		db
			.select({
				enrolmentId: enrolments.id,
				courseId: enrolments.course_id,
				enrolledAt: enrolments.enrolled_at,
				completedAt: enrolments.completed_at,
				learnerName: learners.certificate_name,
				country: learners.country,
				campus: learners.campus,
				isTest: learners.is_test,
				email: sql<
					string | null
				>`(select email from auth.users where auth.users.id = ${learners.auth_user_id})`,
			})
			.from(enrolments)
			.innerJoin(learners, eq(enrolments.learner_id, learners.id))
			.orderBy(desc(enrolments.enrolled_at)),
		db
			.select({
				enrolmentId: lessonProgress.enrolment_id,
				lessonId: lessonProgress.lesson_id,
				completedAt: lessonProgress.completed_at,
				updatedAt: lessonProgress.updated_at,
			})
			.from(lessonProgress),
		db
			.select({
				enrolmentId: quizAttempts.enrolment_id,
				lessonId: quizAttempts.lesson_id,
				passed: quizAttempts.passed,
				submittedAt: quizAttempts.submitted_at,
			})
			.from(quizAttempts),
		db
			.select({
				enrolmentId: taskSubmissions.enrolment_id,
				lessonId: taskSubmissions.lesson_id,
				status: taskSubmissions.status,
				submittedAt: taskSubmissions.submitted_at,
			})
			.from(taskSubmissions)
			.orderBy(asc(taskSubmissions.submitted_at)),
		db
			.select({ enrolmentId: certificates.enrolment_id })
			.from(certificates)
			.where(isNull(certificates.revoked_at)),
	]);

	const certified = new Set(issued.map((row) => row.enrolmentId));
	const byCourse = new Map<string, EnrolmentActivity[]>();
	const hiddenTests = new Map<string, number>();

	for (const row of rows) {
		if (row.isTest) {
			hiddenTests.set(row.courseId, (hiddenTests.get(row.courseId) ?? 0) + 1);
			continue;
		}
		const mine = <T extends { enrolmentId: string }>(items: T[]) =>
			items.filter((item) => item.enrolmentId === row.enrolmentId);
		const myProgress = mine(progress);
		const myAttempts = mine(attempts);
		const myTasks = mine(tasks);
		const activity: EnrolmentActivity = {
			enrolmentId: row.enrolmentId,
			learnerName: row.learnerName,
			email: row.email,
			country: row.country,
			campus: row.campus,
			enrolledAt: row.enrolledAt,
			completedAt: row.completedAt,
			hasCertificate: certified.has(row.enrolmentId),
			hasProgress: myProgress.length + myAttempts.length + myTasks.length > 0,
			completedLessonIds: new Set(
				myProgress
					.filter((item) => item.completedAt)
					.map((item) => item.lessonId),
			),
			quizAttempts: myAttempts.map(({ lessonId, passed }) => ({
				lessonId,
				passed,
			})),
			taskStatuses: new Map(
				myTasks.map((item) => [item.lessonId, item.status]),
			),
			lastActiveAt: latest([
				...myProgress.map((item) => item.updatedAt),
				...myAttempts.map((item) => item.submittedAt),
				...myTasks.map((item) => item.submittedAt),
			]),
		};
		byCourse.set(row.courseId, [
			...(byCourse.get(row.courseId) ?? []),
			activity,
		]);
	}

	return { byCourse, hiddenTests };
}
