import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props { children: ReactNode }
interface State { error: Error | null }

/** Rede de segurança: qualquer erro de render mostra uma tela de recuperação em vez de uma página em branco. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro não tratado na aplicação:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-ink-950 px-4 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-danger/15 text-danger"><AlertTriangle size={26} /></span>
          <div>
            <h1 className="text-lg font-extrabold">Algo deu errado</h1>
            <p className="mt-1 max-w-sm text-[13px] text-mute">
              Ocorreu um erro inesperado ao carregar esta página. Tente recarregar — se o problema continuar, volte para a home.
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.location.reload()} className="btn btn-primary btn-md"><RefreshCw size={14} /> Recarregar</button>
            <a href="/" className="btn btn-outline btn-md">Ir para a home</a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
