const SkeletonCard = ({ variant = 'card' }) => {
  if (variant === 'row') {
    return (
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100 animate-pulse">
        <div className="h-4 w-32 bg-gray-200 rounded"></div>
        <div className="h-4 w-24 bg-gray-200 rounded"></div>
        <div className="h-4 w-20 bg-gray-200 rounded"></div>
        <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
      </div>
    );
  }

  if (variant === 'kpi') {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-pulse">
        <div className="h-4 w-24 bg-gray-200 rounded mb-4"></div>
        <div className="h-8 w-16 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-pulse flex flex-col sm:flex-row justify-between gap-4">
      <div className="space-y-3">
        <div className="h-5 w-32 bg-gray-200 rounded"></div>
        <div className="h-4 w-48 bg-gray-200 rounded"></div>
      </div>
      <div className="h-8 w-24 bg-gray-200 rounded-full"></div>
    </div>
  );
};

export default SkeletonCard;
