import { describe, expect, test } from "bun:test";
import type { Course } from "@/app/[locale]/(website)/academy/_helpers";
import {
	type EnrolmentActivity,
	cohortReport,
	enrolmentSeries,
	funnelSteps,
	learnerStage,
	lessonsDone,
	summarizeCourse,
	toCsv,
} from "./_helpers";

const lesson = (id: string, kind: "video" | "quiz" | "task") => ({
	id,
	kind,
	key: id,
	title: id,
	required: true,
	durationSeconds: null,
	minutes: null,
});

const course = {
	title: "AI for Your Next Opportunity",
	modules: [
		{
			key: "M1",
			title: "Module 1",
			summary: null,
			lessons: [
				lesson("v1", "video"),
				lesson("q1", "quiz"),
				lesson("t1", "task"),
			],
		},
		{
			key: "M2",
			title: "Module 2",
			summary: null,
			lessons: [lesson("v2", "video")],
		},
	],
} as unknown as Course;

const activity = (
	overrides: Partial<EnrolmentActivity> = {},
): EnrolmentActivity => ({
	enrolmentId: crypto.randomUUID(),
	learnerName: "Ada",
	email: null,
	country: "NG",
	campus: null,
	enrolledAt: new Date("2026-11-27"),
	completedAt: null,
	hasCertificate: false,
	hasProgress: false,
	completedLessonIds: new Set(),
	quizAttempts: [],
	taskStatuses: new Map(),
	lastActiveAt: null,
	...overrides,
});

describe("learnerStage", () => {
	test("not started, in a module, tasks left, finished", () => {
		expect(learnerStage(course, activity())).toEqual({ kind: "not_started" });
		expect(learnerStage(course, activity({ hasProgress: true }))).toEqual({
			kind: "in_module",
			index: 0,
			title: "Module 1",
		});
		expect(
			learnerStage(
				course,
				activity({
					hasProgress: true,
					completedLessonIds: new Set(["v1", "q1"]),
				}),
			),
		).toEqual({ kind: "in_module", index: 1, title: "Module 2" });
		expect(
			learnerStage(
				course,
				activity({
					hasProgress: true,
					completedLessonIds: new Set(["v1", "q1", "v2"]),
				}),
			),
		).toEqual({ kind: "tasks_left" });
		expect(learnerStage(course, activity({ completedAt: new Date() }))).toEqual(
			{ kind: "finished" },
		);
	});

	test("counts required lessons done", () => {
		expect(
			lessonsDone(
				course,
				activity({ completedLessonIds: new Set(["v1", "q1"]) }),
			),
		).toEqual({ done: 2, total: 4 });
	});
});

describe("summarizeCourse", () => {
	test("builds the funnel, quiz and task figures", () => {
		const summary = summarizeCourse(course, [
			activity({
				hasProgress: true,
				completedLessonIds: new Set(["v1", "q1", "t1"]),
				quizAttempts: [
					{ lessonId: "q1", passed: false },
					{ lessonId: "q1", passed: true },
				],
				taskStatuses: new Map([["t1", "complete"]]),
			}),
			activity({
				hasProgress: true,
				completedLessonIds: new Set(["v1"]),
				quizAttempts: [{ lessonId: "q1", passed: false }],
			}),
			activity(),
		]);
		expect(summary.enrolled).toBe(3);
		expect(summary.started).toBe(2);
		expect(summary.modules[0].completed).toBe(1);
		const [video, quiz, task] = summary.modules[0].lessons;
		expect(video.done).toBe(2);
		expect(quiz.quiz).toEqual({
			attempts: 3,
			learnersTried: 2,
			learnersPassed: 1,
		});
		expect(task.task).toEqual({ submitted: 1, complete: 1 });
	});
});

describe("cohortReport", () => {
	test("hides any figure about fewer than 5 learners", () => {
		const report = cohortReport(
			course,
			summarizeCourse(course, [activity(), activity()]),
			new Date("2026-12-08T12:00:00Z"),
		);
		expect(report).toContainEqual([
			"Learners enrolled / learners who started",
			"fewer than 5 / 0",
		]);
		expect(report).toContainEqual(["Report generated", "2026-12-08"]);
	});

	test("shows real figures from 5 learners", () => {
		const passed = Array.from({ length: 5 }, () =>
			activity({
				completedLessonIds: new Set(["v1"]),
				quizAttempts: [{ lessonId: "q1", passed: true }],
			}),
		);
		const report = cohortReport(
			course,
			summarizeCourse(course, passed),
			new Date(),
		);
		expect(report).toContainEqual(["q1: attempts / pass rate", "5 / 100%"]);
	});
});

describe("toCsv", () => {
	test("quotes cells with commas, quotes and new lines", () => {
		expect(toCsv([["a", 'say "hi"', "x,y"]])).toBe('a,"say ""hi""","x,y"\n');
	});
});

describe("charts", () => {
	test("enrolment series is a running total for every day", () => {
		const series = enrolmentSeries(
			[
				activity({ enrolledAt: new Date("2026-11-27T10:00:00Z") }),
				activity({ enrolledAt: new Date("2026-11-27T15:00:00Z") }),
				activity({ enrolledAt: new Date("2026-11-29T23:30:00Z") }),
			],
			new Date("2026-11-30T09:00:00Z"),
		);
		expect(series.map((point) => [point.day, point.value])).toEqual([
			["2026-11-27", 2],
			["2026-11-28", 2],
			["2026-11-29", 2],
			["2026-11-30", 3],
		]);
		expect(enrolmentSeries([], new Date())).toEqual([]);
	});

	test("funnel goes from enrolled to finished", () => {
		const steps = funnelSteps(
			summarizeCourse(course, [activity(), activity()]),
		);
		expect(steps.map((step) => step.label)).toEqual([
			"Enrolled",
			"Started",
			"Module 1",
			"Module 2",
			"Finished",
		]);
		expect(steps[0].value).toBe(2);
	});
});
