export default function FormularioLoading() {
  return (
    <div className="min-h-dvh bg-warm-dark py-8 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-5 rounded-[28px] form-glass px-4 py-8 animate-pulse border border-white/80">
          <div className="h-10 w-44 bg-rosa-100 rounded-full mx-auto mb-3" />
          <div className="h-2 w-44 bg-warm-gray-100 rounded mx-auto mb-5" />
          <div className="h-8 w-72 bg-warm-gray-100 rounded-lg mx-auto mb-3" />
          <div className="h-4 w-80 max-w-full bg-warm-gray-100 rounded mx-auto" />
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={`skeleton-${i}`} className="bg-white/95 rounded-[28px] p-5 sm:p-8 border border-white/80 animate-pulse">
              <div className="h-5 w-40 bg-warm-gray-100 rounded mb-5" />
              <div className="space-y-4">
                <div className="h-12 bg-warm-gray-100 rounded-2xl" />
                <div className="h-12 bg-warm-gray-100 rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
