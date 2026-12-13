import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { normalizeTagInput } from '../schemas/profile.schemas'

interface TagInputFieldProps {
    id: string
    label: string
    placeholder: string
    items: string[]
    suggestions?: string[]
    maxItems: number
    onChange: (nextItems: string[]) => void
    error?: string
}

export default function TagInputField({
    id,
    label,
    placeholder,
    items,
    suggestions = [],
    maxItems,
    onChange,
    error,
}: TagInputFieldProps) {
    const [draft, setDraft] = useState('')
    const [localError, setLocalError] = useState<string | null>(null)

    function handleAdd(raw: string) {
        const result = normalizeTagInput(raw, items, maxItems)
        if (!result.ok) {
            setLocalError(result.error)
            return
        }
        setLocalError(null)
        onChange([...items, result.value])
        setDraft('')
    }

    function handleRemove(target: string) {
        setLocalError(null)
        onChange(items.filter((item) => item !== target))
    }

    const availableSuggestions = suggestions.filter(
        (s) =>
            !items.some(
                (existing) => existing.toLowerCase() === s.toLowerCase(),
            ),
    )

    const displayedError = localError ?? error

    return (
        <div className="space-y-2.5">
            <label htmlFor={id} className="block text-xs font-semibold text-brand">
                {label}
            </label>

            <div className="flex gap-2">
                <input
                    id={id}
                    type="text"
                    value={draft}
                    onChange={(event) => {
                        setDraft(event.target.value)
                        if (localError) setLocalError(null)
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault()
                            handleAdd(draft)
                        }
                    }}
                    placeholder={placeholder}
                    aria-invalid={Boolean(displayedError)}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-white px-3.5 text-sm text-brand placeholder:text-neutral-400 outline-none focus:border-brand"
                />

                <button
                    type="button"
                    onClick={() => handleAdd(draft)}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-xs font-medium text-brand transition-colors hover:border-neutral-400"
                >
                    <Plus size={14} aria-hidden="true" />
                    <span>Add</span>
                </button>
            </div>

            {displayedError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                    {displayedError}
                </p>
            )}

            {items.length > 0 && (
                <ul
                    className="flex flex-wrap gap-2"
                    aria-label={`Selected ${label.toLowerCase()}`}
                >
                    {items.map((item) => (
                        <li key={item}>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background-soft px-3 py-1 text-xs font-medium text-brand">
                                <span>{item}</span>
                                <button
                                    type="button"
                                    onClick={() => handleRemove(item)}
                                    aria-label={`Remove ${item}`}
                                    className="rounded-full p-0.5 text-muted transition-colors hover:text-brand"
                                >
                                    <X size={12} aria-hidden="true" />
                                </button>
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {availableSuggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-muted">Suggestions:</span>
                    {availableSuggestions.map((suggestion) => (
                        <button
                            key={suggestion}
                            type="button"
                            onClick={() => handleAdd(suggestion)}
                            className="rounded-full border border-border bg-white px-2.5 py-0.5 text-[11px] font-medium text-muted transition-colors hover:border-neutral-400 hover:text-brand"
                        >
                            + {suggestion}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
