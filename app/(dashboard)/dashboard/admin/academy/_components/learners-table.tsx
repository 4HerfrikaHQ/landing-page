import type { Course } from "@/app/[locale]/(website)/academy/_helpers";
import { DataCard } from "@/components/dashboard/data-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { Users } from "lucide-react";
import { countryName } from "../../academy-tasks/_helpers";
import {
	type EnrolmentActivity,
	type LearnerStage,
	learnerStage,
	lessonsDone,
} from "../_helpers";

const COLUMNS = [
	"Learner",
	"Where",
	"Joined",
	"Where they are",
	"Lessons",
	"Last active",
];

function stageLabel(stage: LearnerStage) {
	switch (stage.kind) {
		case "not_started":
			return "Not started";
		case "in_module":
			return stage.title;
		case "awaiting_completion":
			return "Waiting on task reviews";
		case "finished":
			return "Finished";
	}
}

function LearnerRow({
	course,
	activity,
}: {
	course: Course;
	activity: EnrolmentActivity;
}) {
	const { done, total } = lessonsDone(course, activity);
	const lastActive = activity.lastActiveAt
		? format(activity.lastActiveAt, "MMM d")
		: "—";
	const where = activity.country ? countryName(activity.country) : "—";

	return (
		<TableRow>
			<TableCell>
				<div className="font-medium text-foreground">
					{activity.learnerName}
				</div>
				<div className="text-xs text-muted-foreground">
					{activity.email ?? "—"}
				</div>
			</TableCell>
			<TableCell className="text-sm text-muted-foreground">
				<div>{where}</div>
				<div className="text-xs">{activity.campus ?? ""}</div>
			</TableCell>
			<TableCell className="whitespace-nowrap text-sm text-muted-foreground">
				{format(activity.enrolledAt, "MMM d, yyyy")}
			</TableCell>
			<TableCell className="text-sm text-foreground">
				{stageLabel(learnerStage(course, activity))}
			</TableCell>
			<TableCell className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">
				{done} / {total}
			</TableCell>
			<TableCell className="whitespace-nowrap text-sm text-muted-foreground">
				{lastActive}
			</TableCell>
		</TableRow>
	);
}

export function LearnersTable({
	course,
	activities,
}: {
	course: Course;
	activities: EnrolmentActivity[];
}) {
	if (activities.length === 0) {
		return (
			<EmptyState
				icon={Users}
				title="No learners yet"
				description="Learners appear here as soon as they enrol in this course."
			/>
		);
	}

	return (
		<DataCard className="overflow-hidden">
			<Table>
				<TableHeader>
					<TableRow className="bg-muted">
						{COLUMNS.map((column) => (
							<TableHead key={column}>{column}</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{activities.map((activity) => (
						<LearnerRow
							key={activity.enrolmentId}
							course={course}
							activity={activity}
						/>
					))}
				</TableBody>
			</Table>
		</DataCard>
	);
}
