import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { useUiStore } from '../../store/uiStore';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
  scopeLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[ErrorBoundary${this.props.scopeLabel ? `:${this.props.scopeLabel}` : ''}]`, error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const lang = useUiStore.getState().language;
      const t = getDictionary(lang);
      return (
        <div className="min-h-[50vh] flex items-center justify-center p-5">
          <div className="w-full max-w-sm rounded-2xl bg-tg-surface border border-tg-border p-6 text-center flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-tg-text">{t.errorTitle}</h2>
            <p className="text-sm text-tg-hint">{t.unexpectedError}</p>
            <Button onClick={this.handleReload} fullWidth>
              {t.reloadApp}
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
