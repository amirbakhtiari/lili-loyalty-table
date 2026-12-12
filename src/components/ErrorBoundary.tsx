import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#100508] text-white flex items-center justify-center p-6 text-center font-sans"
        >
          <div className="max-w-md rounded-3xl border border-rose-900/70 bg-[#1a080d] p-6 space-y-4">
            <h1 className="text-lg font-black text-rose-200">
              فروشگاه پوشاک لی لی کیدز
            </h1>
            <p className="text-sm text-rose-100/80 leading-relaxed">
              در بارگذاری صفحه مشکلی پیش آمد. لطفاً صفحه را یک‌بار تازه کنید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold cursor-pointer"
            >
              بارگذاری مجدد
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
