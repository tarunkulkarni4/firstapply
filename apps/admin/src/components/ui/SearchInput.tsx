import { Search, X } from 'lucide-react'

interface SearchInputProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    ariaLabel: string
}

export default function SearchInput({
    value,
    onChange,
    placeholder = 'Search...',
    ariaLabel,
}: SearchInputProps) {
    return (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 focus-within:border-brand">
            <Search
                size={15}
                className="shrink-0 text-muted"
                aria-hidden="true"
            />
            <input
                type="search"
                aria-label={ariaLabel}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent text-xs text-brand outline-none sm:text-sm"
            />
            {value && (
                <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => onChange('')}
                    className="text-muted hover:text-brand"
                >
                    <X size={14} aria-hidden="true" />
                </button>
            )}
        </div>
    )
}
