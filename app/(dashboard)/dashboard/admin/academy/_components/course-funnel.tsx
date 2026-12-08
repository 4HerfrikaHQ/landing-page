import { DataCard } from "@/components/dashboard/data-card";
import type { CourseSummary } from "../_helpers";

type FunnelLesson = CourseSummary["modules"][number]["lessons"][number];

function LessonDetail({ lesson }: { lesson: FunnelLesson }) {
	if (lesson.quiz) {
		return (
			<span>
				{lesson.quiz.learnersPassed} passed · {lesson.quiz.attempts} attempts
			</span>
		);
	}
	if (lesson.task) {
		return (
			<span>
				{lesson.task.submitted} submitted · {lesson.task.complete} complete
			</span>
		);
	}
	return null;
}

function LessonBar({
	lesson,
	enrolled,
}: {
	lesson: FunnelLesson;
	enrolled: number;
}) {
	const share = enrolled === 0 ? 0 : lesson.done / enrolled;

	return (
		<li className="grid gap-1.5">
			<div className="flex items-baseline justify-between gap-3 text-sm">
				<span className="min-w-0 truncate text-foreground">{lesson.title}</span>
				<span className="shrink-0 tabular-nums text-muted-foreground">
					{lesson.done} of {enrolled}
				</span>
			</div>
			<div className="h-2 overflow-hidden rounded-full bg-muted">
				<div
					className="h-full rounded-full bg-primary-500"
					style={{ width: `${Math.round(share * 100)}%` }}
				/>
			</div>
			<div className="text-xs text-muted-foreground">
				<LessonDetail lesson={lesson} />
			</div>
		</li>
	);
}

export function CourseFunnel({ summary }: { summary: CourseSummary }) {
	return (
		<div className="grid gap-4 md:grid-cols-2">
			{summary.modules.map((module) => (
				<DataCard key={module.key} className="p-5">
					<div className="mb-4 flex items-baseline justify-between gap-3">
						<h3 className="font-heading text-base font-semibold text-foreground">
							{module.title}
						</h3>
						<span className="shrink-0 text-sm tabular-nums text-muted-foreground">
							{module.completed} finished
						</span>
					</div>
					<ul className="grid gap-4">
						{module.lessons.map((lesson) => (
							<LessonBar
								key={lesson.id}
								lesson={lesson}
								enrolled={summary.enrolled}
							/>
						))}
					</ul>
				</DataCard>
			))}
		</div>
	);
}
