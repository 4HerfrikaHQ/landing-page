import {
	SkeletonBlock,
	SkeletonPageHeader,
} from "@/components/dashboard/skeleton";

const STATS = ["enrolled", "started", "finished", "certificates"];
const MODULES = ["m1", "m2", "m3", "m4"];

export default function AcademyLearnersLoading() {
	return (
		<div>
			<SkeletonPageHeader />
			<SkeletonBlock className="mb-6 h-7 w-72" />
			<div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
				{STATS.map((stat) => (
					<SkeletonBlock key={stat} className="h-32 rounded-2xl" />
				))}
			</div>
			<div className="grid gap-4 md:grid-cols-2">
				{MODULES.map((module) => (
					<SkeletonBlock key={module} className="h-64 rounded-2xl" />
				))}
			</div>
		</div>
	);
}
