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
            console.error('Unhandled UI error:', error, info)
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-white px-5">
                    <main className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center">
                        <h1 className="text-xl font-bold tracking-tight text-brand">
                            Something went wrong
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            An unexpected error occurred while loading this
                            page. Please try again.
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
                                type="button"
                                onClick={() =>
                                    this.setState({ hasError: false })
                                }
                                className="rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
                            >
                                Try again
                            </button>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="rounded-xl border border-border bg-white px-5 py-2.5 text-xs font-medium text-brand hover:border-neutral-400"
                            >
                                Reload page
                            </button>
                        </div>
                    </main>
                </div>
            )
        }

        return this.props.children
    }
}
