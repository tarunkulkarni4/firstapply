import { Component, type ErrorInfo, type ReactNode } from 'react'

interface AppErrorBoundaryProps {
    children: ReactNode
}

interface AppErrorBoundaryState {
    hasError: boolean
}

export default class AppErrorBoundary extends Component<
    AppErrorBoundaryProps,
    AppErrorBoundaryState
> {
    state: AppErrorBoundaryState = { hasError: false }

    static getDerivedStateFromError(): AppErrorBoundaryState {
        return { hasError: true }
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        if (import.meta.env.DEV) {
            console.error('Unhandled admin UI error:', error, info)
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-background-soft px-5">
                    <main className="w-full max-w-md rounded-xl border border-border bg-white p-8 text-center">
                        <h1 className="text-lg font-bold text-brand">
                            Unable to render view
                        </h1>
                        <p className="mt-2 text-xs leading-relaxed text-muted">
                            An unexpected rendering or chunk-loading error
                            occurred.
                        </p>
                        <div className="mt-5 flex justify-center gap-2.5">
                            <button
                                type="button"
                                onClick={() =>
                                    this.setState({ hasError: false })
                                }
                                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                            >
                                Try again
                            </button>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="rounded-lg border border-border bg-white px-4 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                            >
                                Reload
                            </button>
                        </div>
                    </main>
                </div>
            )
        }

        return this.props.children
    }
}
