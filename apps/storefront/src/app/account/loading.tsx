import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() { return <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>; }
