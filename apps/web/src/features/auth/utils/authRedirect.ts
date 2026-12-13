const AUTH_ROUTE_PREFIXES = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
]

/**
 * Validates a return-to-page redirect destination after future authentication.
 * Rejects external URLs, protocol-relative URLs, unsafe schemes, malformed paths,
 * and authentication route loops.
 */
export function validateAuthRedirect(
    raw: string | null | undefined,
    fallback: string = '/',
): string {
    if (!raw) {
        return fallback
    }

    const trimmed = raw.trim()
    if (!trimmed) {
        return fallback
    }

    // Must start with a single forward slash and not protocol-relative "//" or "/\"
    if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
        return fallback
    }

    // Reject control characters
    const hasControlChar = Array.from(trimmed).some((ch) => {
        const code = ch.charCodeAt(0)
        return code <= 0x1f || code === 0x7f
    })
    if (hasControlChar) {
        return fallback
    }

    let parsed: URL
    try {
        parsed = new URL(trimmed, 'https://firstapply.local')
    } catch {
        return fallback
    }

    if (parsed.origin !== 'https://firstapply.local') {
        return fallback
    }

    const normalizedPath = parsed.pathname.toLowerCase()
    const isAuthLoop = AUTH_ROUTE_PREFIXES.some(
        (prefix) =>
            normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`),
    )

    if (isAuthLoop) {
        return fallback
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`
}

export function buildAuthUrlWithRedirect(
    authPath: '/login' | '/register',
    redirectTarget: string | null | undefined,
): string {
    const safeRedirect = validateAuthRedirect(redirectTarget, '/')
    if (safeRedirect === '/') {
        return authPath
    }

    const params = new URLSearchParams({ redirect: safeRedirect })
    return `${authPath}?${params.toString()}`
}
