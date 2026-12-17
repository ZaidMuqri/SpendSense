export default function DashboardLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 rounded-full border-2 border-[#18664E] border-t-transparent animate-spin" />
        <p className="text-xs font-medium text-[#5A6B63]">
          Loading workspace...
        </p>
      </div>
    </div>
  );
}
