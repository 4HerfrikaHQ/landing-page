import type { Course } from "@/app/[locale]/(website)/academy/_helpers";
import type { TaskSubmissionStatus } from "@/src/db/schema/tables";
import { REPORT_MIN_GROUP, REPORT_TIME_ZONE } from "./_schema";

export type EnrolmentActivity = {
	enrolmentId: string;
	learnerName: string;
	email: string | null;
	country: string | null;
	campus: string | null;
	enrolledAt: Date;
	completedAt: Date | null;
	hasCertificate: boolean;
	completedLessonIds: ReadonlySet<string>;
	quizAttempts: ReadonlyArray<{ lessonId: string; passed: boolean }>;
	taskStatuses: ReadonlyMap<string, TaskSubmissionStatus>;
	lastActiveAt: Date | null;
};

type CourseModule = Course["modules"][number];

export type LearnerStage =
	| { kind: "not_started" }
	| { kind: "in_module"; index: number; title: string }
	| { kind: "awaiting_completion" }
	| { kind: "finished" };

function requiredLessonIds(module: CourseModule) {
	return module.lessons
		.filter((lesson) => lesson.required)
		.map((lesson) => lesson.id);
}

function isModuleDone(module: CourseModule, done: ReadonlySet<string>) {
	return requiredLessonIds(module).every((id) => done.has(id));
}

export function learnerStage(
	course: Course,
	activity: EnrolmentActivity,
): LearnerStage {
	if (activity.completedAt) return { kind: "finished" };
	if (activity.completedLessonIds.size === 0) return { kind: "not_started" };
	const index = course.modules.findIndex(
		(module) => !isModuleDone(module, activity.completedLessonIds),
	);
	if (index === -1) return { kind: "awaiting_completion" };
	return { kind: "in_module", index, title: course.modules[index].title };
}

export function lessonsDone(course: Course, activity: EnrolmentActivity) {
	const required = course.modules.flatMap(requiredLessonIds);
	return {
		done: required.filter((id) => activity.completedLessonIds.has(id)).length,
		total: required.length,
	};
}

function quizStats(lessonId: string, activities: EnrolmentActivity[]) {
	const attempts = activities.flatMap((activity) =>
		activity.quizAttempts.filter((attempt) => attempt.lessonId === lessonId),
	);
	const tried = activities.filter((activity) =>
		activity.quizAttempts.some((attempt) => attempt.lessonId === lessonId),
	);
	return {
		attempts: attempts.length,
		learnersTried: tried.length,
		learnersPassed: tried.filter((activity) =>
			activity.quizAttempts.some(
				(attempt) => attempt.lessonId === lessonId && attempt.passed,
			),
		).length,
	};
}

function taskStats(lessonId: string, activities: EnrolmentActivity[]) {
	const statuses = activities.flatMap((activity) => {
		const status = activity.taskStatuses.get(lessonId);
		return status ? [status] : [];
	});
	return {
		submitted: statuses.length,
		complete: statuses.filter((status) => status === "complete").length,
	};
}

export function summarizeCourse(
	course: Course,
	activities: EnrolmentActivity[],
) {
	return {
		enrolled: activities.length,
		started: activities.filter(
			(activity) => activity.completedLessonIds.size > 0,
		).length,
		finished: activities.filter((activity) => activity.completedAt).length,
		certificates: activities.filter((activity) => activity.hasCertificate)
			.length,
		modules: course.modules.map((module, index) => ({
			key: module.key,
			index,
			title: module.title,
			completed: activities.filter((activity) =>
				isModuleDone(module, activity.completedLessonIds),
			).length,
			lessons: module.lessons.map((lesson) => ({
				id: lesson.id,
				kind: lesson.kind,
				title: lesson.title,
				done: activities.filter((activity) =>
					activity.completedLessonIds.has(lesson.id),
				).length,
				quiz: lesson.kind === "quiz" ? quizStats(lesson.id, activities) : null,
				task: lesson.kind === "task" ? taskStats(lesson.id, activities) : null,
			})),
		})),
	};
}

export type CourseSummary = ReturnType<typeof summarizeCourse>;

function figure(learners: number, value: string) {
	if (learners > 0 && learners < REPORT_MIN_GROUP) return "fewer than 5";
	return value;
}

function count(learners: number) {
	return figure(learners, String(learners));
}

function percent(part: number, whole: number) {
	if (whole === 0) return "0%";
	return figure(whole, `${Math.round((part / whole) * 100)}%`);
}

export function reportDate(date: Date) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: REPORT_TIME_ZONE,
	}).format(date);
}

export function cohortReport(
	course: Course,
	summary: CourseSummary,
	generatedAt: Date,
) {
	const lessons = summary.modules.flatMap((module) => module.lessons);
	return [
		["Item", "Figure"],
		["Course", course.title],
		["Report generated", reportDate(generatedAt)],
		[
			"Learners enrolled / learners who started",
			`${count(summary.enrolled)} / ${count(summary.started)}`,
		],
		...summary.modules.map((module) => [
			`Completed ${module.title}`,
			count(module.completed),
		]),
		[
			"Completed the whole course / certificates issued",
			`${count(summary.finished)} / ${count(summary.certificates)}`,
		],
		...lessons.flatMap((lesson) =>
			lesson.quiz
				? [
						[
							`${lesson.title}: attempts / pass rate`,
							`${figure(lesson.quiz.learnersTried, String(lesson.quiz.attempts))} / ${percent(lesson.quiz.learnersPassed, lesson.quiz.learnersTried)}`,
						],
					]
				: [],
		),
		...lessons.flatMap((lesson) =>
			lesson.task
				? [
						[
							`${lesson.title}: submitted / marked Complete`,
							`${count(lesson.task.submitted)} / ${count(lesson.task.complete)}`,
						],
					]
				: [],
		),
		["Survey responses: before / after", "Not collected on the platform"],
	];
}

function csvCell(value: string) {
	return /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function toCsv(rows: string[][]) {
	return `${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function enrolmentSeries(activities: EnrolmentActivity[], today: Date) {
	if (activities.length === 0) return [];
	const days = activities.map((activity) => reportDate(activity.enrolledAt));
	const first = Date.parse(days.reduce((a, b) => (a < b ? a : b)));
	const last = Date.parse(reportDate(today));
	const label = new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "short",
		timeZone: "UTC",
	});
	const series = [];
	for (let time = first; time <= last; time += DAY_MS) {
		const day = new Date(time).toISOString().slice(0, 10);
		series.push({
			day,
			label: label.format(time),
			value: days.filter((enrolled) => enrolled <= day).length,
		});
	}
	return series;
}

export function funnelSteps(summary: CourseSummary) {
	return [
		{ label: "Enrolled", value: summary.enrolled },
		{ label: "Started", value: summary.started },
		...summary.modules.map((module) => ({
			label: `Module ${module.index + 1}`,
			value: module.completed,
		})),
		{ label: "Finished", value: summary.finished },
	];
}
