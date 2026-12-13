interface SocialAuthButtonProps {
    label?: string
}

/**
 * Google sign-in button kept clearly unavailable until OAuth is configured.
 * Intentionally avoids using a generic Lucide icon to imitate Google's brand mark.
 */
export default function SocialAuthButton({
    label = 'Continue with Google',
}: SocialAuthButtonProps) {
    return (
        <div className="space-y-1.5">
            <button
                type="button"
                disabled
                aria-disabled="true"
                title="Google authentication is not yet configured"
                className="flex h-11 w-full items-center justify-between rounded-xl border border-border bg-background-soft px-4 text-sm font-medium text-neutral-500"
            >
                <span>{label}</span>
                <span className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-muted">
                    Unavailable
                </span>
            </button>
        </div>
    )
}
