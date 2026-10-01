import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RotateCcw, Copy, Check, ChevronDown, ChevronRight } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  copied: boolean;
  detailsOpen: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    copied: false,
    detailsOpen: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      copied: false,
      detailsOpen: false,
    });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  private handleCopy = () => {
    const { error, errorInfo } = this.state;
    const report = `CROCPLUS Error Report\nTimestamp: ${new Date().toISOString()}\nMessage: ${error?.message}\nStack: ${error?.stack}\nComponent Stack: ${errorInfo?.componentStack}`;
    navigator.clipboard.writeText(report).catch(() => {});
    this.setState({ copied: true });
    setTimeout(() => this.setState({ copied: false }), 2000);
  };

  private toggleDetails = () => {
    this.setState((prev) => ({ detailsOpen: !prev.detailsOpen }));
  };

  public render() {
    if (this.state.hasError) {
      const { fallbackTitle = 'Something went wrong rendering this view' } = this.props;
      const { error, errorInfo, copied, detailsOpen } = this.state;

      return (
        <div className="min-h-[340px] flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white dark:bg-neutral-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 shadow-lg text-neutral-900 dark:text-neutral-100 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 flex items-center justify-center text-rose-600 shrink-0">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-base text-rose-600 dark:text-rose-400">
                  {fallbackTitle}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1">
                  An unexpected runtime error occurred. You can reload this view or copy the diagnostic report.
                </p>
              </div>
            </div>

            {error?.message && (
              <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs font-mono text-rose-700 dark:text-rose-300 break-words">
                {error.message}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reload view</span>
              </button>

              <button
                type="button"
                onClick={this.handleCopy}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied report' : 'Copy error report'}</span>
              </button>

              <button
                type="button"
                onClick={this.toggleDetails}
                className="ml-auto text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 flex items-center gap-1 cursor-pointer"
              >
                <span>Diagnostic details</span>
                {detailsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>

            {detailsOpen && (
              <div className="mt-3 p-3 rounded-xl bg-neutral-950 text-neutral-300 font-mono text-[11px] leading-relaxed max-h-48 overflow-y-auto space-y-2 border border-neutral-800">
                <div>
                  <div className="text-neutral-500 font-bold mb-1">Stack Trace:</div>
                  <pre className="whitespace-pre-wrap text-neutral-400">{error?.stack || 'No stack trace available'}</pre>
                </div>
                {errorInfo?.componentStack && (
                  <div>
                    <div className="text-neutral-500 font-bold mb-1">Component Stack:</div>
                    <pre className="whitespace-pre-wrap text-neutral-400">{errorInfo.componentStack}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
