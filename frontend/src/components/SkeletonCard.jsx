const SkeletonCard = ({ variant = 'card', count = 1 }) => {
  const cls = "animate-pulse bg-slate-200 rounded-xl";
  
  if (variant === 'row') return (
    <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-100 bg-white">
      <div className={`${cls} h-8 w-8 rounded-full flex-shrink-0`} />
      <div className="flex-1 space-y-2">
        <div className={`${cls} h-3.5 w-40`} />
        <div className={`${cls} h-3 w-24`} />
      </div>
      <div className={`${cls} h-6 w-20 rounded-full`} />
      <div className={`${cls} h-8 w-28 rounded-lg`} />
    </div>
  );

  if (variant === 'kpi') return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className={`${cls} h-3.5 w-28`} />
        <div className={`${cls} h-9 w-9 rounded-xl`} />
      </div>
      <div className={`${cls} h-9 w-20`} />
      <div className={`${cls} h-3 w-36`} />
    </div>
  );

  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-3 flex-1">
          <div className={`${cls} h-4 w-32`} />
          <div className={`${cls} h-3 w-48`} />
          <div className={`${cls} h-3 w-24`} />
        </div>
        <div className={`${cls} h-6 w-20 rounded-full`} />
      </div>
    </div>
  ));
};

export default SkeletonCard;
