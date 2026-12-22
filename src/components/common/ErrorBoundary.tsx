import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly title?: string;
  readonly description?: string;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public override state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/90 p-6 text-center text-[#111827]">
          <h2 className="text-[16px] font-medium text-red-900">
            {this.props.title ?? 'Terjadi gangguan pada tampilan'}
          </h2>
          <p className="mt-1.5 max-w-md text-[12px] text-red-800">
            {this.props.description ??
              'Komponen mengalami error saat dirender. Silakan coba muat ulang.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 rounded-full bg-red-600 px-4 py-1.5 text-[12px] font-medium text-white transition hover:bg-red-500"
          >
            Coba Lagi
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
