export function ChartEmpty({ text }: { text: string }) {
	return (
		<div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
			{text}
		</div>
	);
}
