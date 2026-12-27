export function CardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] w-full border border-gold/10 bg-royal/40" />
      <div className="mt-4 h-4 w-2/3 bg-royal/60" />
      <div className="mt-2 h-3 w-full bg-royal/40" />
      <div className="mt-3 h-3 w-1/3 bg-royal/40" />
    </div>
  )
}

export function GridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  )
}
