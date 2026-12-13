import type { StatusTone } from '../components/ui/StatusBadge'
import type {
    AvailabilityStatus,
    CollectionRunStatus,
    ErrorSeverity,
    PublicationStatus,
    ReportStatus,
    SourceConfigStatus,
    SourceHealthStatus,
} from '../types/admin.types'

export function getPublicationTone(status: PublicationStatus): StatusTone {
    switch (status) {
        case 'published':
            return 'green'
        case 'pending_review':
            return 'amber'
        case 'rejected':
            return 'red'
        case 'draft':
            return 'blue'
        case 'unpublished':
        case 'archived':
            return 'grey'
    }
}

export function getAvailabilityTone(status: AvailabilityStatus): StatusTone {
    switch (status) {
        case 'active':
            return 'green'
        case 'expired':
            return 'amber'
        case 'closed':
            return 'red'
        case 'unknown':
            return 'grey'
    }
}

export function getSourceConfigTone(status: SourceConfigStatus): StatusTone {
    switch (status) {
        case 'configured':
            return 'green'
        case 'planned':
            return 'blue'
        case 'not_configured':
            return 'amber'
        case 'disabled':
            return 'grey'
    }
}

export function getSourceHealthTone(status: SourceHealthStatus): StatusTone {
    switch (status) {
        case 'healthy':
            return 'green'
        case 'degraded':
            return 'amber'
        case 'failed':
            return 'red'
        case 'unknown':
            return 'grey'
    }
}

export function getRunStatusTone(status: CollectionRunStatus): StatusTone {
    switch (status) {
        case 'successful':
            return 'green'
        case 'partial':
            return 'amber'
        case 'failed':
            return 'red'
        case 'running':
        case 'queued':
            return 'blue'
        case 'cancelled':
        case 'skipped':
            return 'grey'
    }
}

export function getErrorSeverityTone(severity: ErrorSeverity): StatusTone {
    switch (severity) {
        case 'info':
            return 'blue'
        case 'warning':
            return 'amber'
        case 'error':
        case 'critical':
            return 'red'
    }
}

export function getReportStatusTone(status: ReportStatus): StatusTone {
    switch (status) {
        case 'resolved':
            return 'green'
        case 'under_review':
            return 'blue'
        case 'open':
            return 'amber'
        case 'dismissed':
            return 'grey'
    }
}
