const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-3">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
    <p className="text-sm text-gray-500">{message}</p>
  </div>
);

export default LoadingSpinner;
