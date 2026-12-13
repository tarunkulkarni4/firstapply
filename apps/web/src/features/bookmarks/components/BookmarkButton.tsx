import { Link, useLocation } from 'react-router-dom'
import { Bookmark, Loader2 } from 'lucide-react'
import { buildAuthUrlWithRedirect } from '../../auth/utils/authRedirect'
import type { BookmarkButtonState } from '../types/bookmarks.types'

interface BookmarkButtonProps {
    jobId: string
    jobTitle: string
    state?: BookmarkButtonState
    onToggle?: (jobId: string) => void
    fullWidth?: boolean
    isPreviewMode?: boolean
}

export default function BookmarkButton({
    jobId,
    jobTitle,
    state = 'auth_required',
    onToggle,
    fullWidth = false,
    isPreviewMode = false,
}: BookmarkButtonProps) {
    const location = useLocation()
    const currentReturnPath = `${location.pathname}${location.search}`

    const baseWidth = fullWidth ? 'w-full justify-center' : ''

    if (state === 'auth_required') {
        return (
            <Link
                to={buildAuthUrlWithRedirect('/login', currentReturnPath)}
                title="Sign in to save jobs"
                aria-label={`Sign in to bookmark ${jobTitle}`}
                className={`inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs font-medium text-muted transition-colors hover:border-neutral-400 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${baseWidth}`}
            >
                <Bookmark size={15} aria-hidden="true" />
                <span>Save</span>
            </Link>
        )
    }

    if (state === 'unavailable') {
        return (
            <button
                type="button"
                disabled
                aria-disabled="true"
                title="Bookmarking is currently unavailable"
                aria-label={`Bookmark ${jobTitle} (unavailable)`}
                className={`inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-medium text-muted opacity-70 ${baseWidth}`}
            >
                <Bookmark size={15} aria-hidden="true" />
                <span>Save</span>
            </button>
        )
    }

    const isBusy = state === 'saving' || state === 'removing'
    const isSaved = state === 'saved' || state === 'removing'

    return (
        <button
            type="button"
            disabled={isBusy}
            onClick={() => onToggle?.(jobId)}
            aria-pressed={isSaved}
            aria-label={
                isSaved
                    ? `Remove ${jobTitle} from saved jobs`
                    : `Save ${jobTitle}`
            }
            title={
                isPreviewMode
                    ? 'Development preview — saved in memory only (not persisted)'
                    : isSaved
                      ? 'Remove from saved jobs'
                      : 'Save job'
            }
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60 ${
                isSaved
                    ? 'border-brand bg-brand text-white hover:bg-neutral-800'
                    : 'border-border bg-white text-brand hover:border-neutral-400'
            } ${baseWidth}`}
        >
            {isBusy ? (
                <Loader2
                    size={15}
                    className="animate-spin"
                    aria-hidden="true"
                />
            ) : (
                <Bookmark
                    size={15}
                    className={isSaved ? 'fill-current' : ''}
                    aria-hidden="true"
                />
            )}
            <span>
                {state === 'saving'
                    ? 'Saving...'
                    : state === 'removing'
                      ? 'Removing...'
                      : isSaved
                        ? 'Saved'
                        : 'Save'}
            </span>
        </button>
    )
}
