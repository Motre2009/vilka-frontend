import Skeleton from '../ui/Skeleton'

export default function ProductCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="space-y-2 p-4">
                <Skeleton className="h-3 w-16 rounded-full" />
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-2/3 rounded-full" />
                <Skeleton className="h-4 w-12 rounded-full" />
                <Skeleton className="mt-2 h-5 w-24 rounded-full" />
            </div>
        </div>
    )
}
