interface AuthFormHeaderProps {
    title: string
    subtitle: string
}

export default function AuthFormHeader({
    title,
    subtitle,
}: AuthFormHeaderProps) {
    return (
        <div className="mb-7">
            <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
                {subtitle}
            </p>
        </div>
    )
}
