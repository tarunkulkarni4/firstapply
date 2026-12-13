import { useEffect, useRef } from 'react'

interface ConfirmDialogProps {
    open: boolean
    title: string
    description: string
    confirmLabel: string
    onConfirm: () => void
    onCancel: () => void
    destructive?: boolean
}

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    onConfirm,
    onCancel,
    destructive = false,
}: ConfirmDialogProps) {
    const cancelBtnRef = useRef<HTMLButtonElement | null>(null)

    useEffect(() => {
        if (!open) return
        cancelBtnRef.current?.focus()

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onCancel()
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [open, onCancel])

    if (!open) return null

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onCancel()
            }}
        >
            <div className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-lg">
                <h2
                    id="confirm-dialog-title"
                    className="text-base font-bold text-brand"
                >
                    {title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                    {description}
                </p>

                <div className="mt-6 flex justify-end gap-2.5">
                    <button
                        ref={cancelBtnRef}
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border border-border bg-white px-4 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold text-white ${
                            destructive
                                ? 'bg-red-700 hover:bg-red-800'
                                : 'bg-brand hover:bg-neutral-800'
                        }`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}
