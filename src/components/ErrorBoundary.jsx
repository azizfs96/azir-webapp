import { Component } from 'react'

// Catches render/runtime errors in the subtree and shows a friendly RTL fallback
// instead of a blank white screen. Reset via full reload or "retry".
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // Hook point for a real error-reporting service (Sentry, etc.)
    console.error('ErrorBoundary caught:', error, info)
  }

  handleRetry = () => this.setState({ hasError: false, error: null })

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-[#F7F9FB] px-6 py-16">
        <div className="flex w-full max-w-[520px] flex-col items-center rounded-[16px] border border-[#BDCAC0]/30 bg-white p-10 text-center shadow-md">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
            <svg className="h-10 w-10 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 9v4M12 17h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z" />
            </svg>
          </span>
          <h1 className="mt-6 text-2xl font-bold text-[#191C1E]">حدث خطأ غير متوقع</h1>
          <p className="mt-3 text-base leading-7 text-[#5F6B63]">
            نعتذر، حصل خلل أثناء عرض هذه الصفحة. يمكنك المحاولة مجدداً أو العودة للرئيسية.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row-reverse">
            <button
              onClick={this.handleRetry}
              className="flex-1 rounded-[14px] bg-[#006C4B] py-3.5 text-base font-semibold text-white transition-opacity hover:opacity-90"
            >
              إعادة المحاولة
            </button>
            <button
              onClick={() => (window.location.href = '/')}
              className="flex-1 rounded-[14px] border border-[#BDCAC0] py-3.5 text-base font-semibold text-[#191C1E] transition-colors hover:bg-[#F7F9FB]"
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      </div>
    )
  }
}
