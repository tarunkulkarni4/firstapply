import type { SourceBrand } from '../../config/sources'

interface LogoMarqueeProps {
    items: SourceBrand[]
    direction?: 'left' | 'right'
    label: string
}

export default function LogoMarquee({
    items,
    direction = 'left',
    label,
}: LogoMarqueeProps) {
    return (
        <div
            className="logo-marquee"
            aria-label={label}
        >
            <div
                className={`logo-track ${direction === 'right'
                        ? 'logo-track-reverse'
                        : ''
                    }`}
            >
                {[0, 1].map((group) => (
                    <div
                        key={group}
                        className="logo-group"
                        aria-hidden={group === 1 ? true : undefined}
                    >
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="logo-item"
                            >
                                {item.logo ? (
                                    <img
                                        src={item.logo}
                                        alt={item.name}
                                        loading="lazy"
                                        className="h-8 w-auto max-w-32 object-contain"
                                    />
                                ) : (
                                    <span>{item.name}</span>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}