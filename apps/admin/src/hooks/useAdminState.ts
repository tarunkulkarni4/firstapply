import { createContext, useContext } from 'react'
import type {
    AdminActionResult,
    AdminCompanyRecord,
    AdminErrorRecord,
    AdminJobRecord,
    AdminSourceRecord,
    AdminUserRecord,
    AnalyticsSummary,
    AuditLogRecord,
    CollectionRunRecord,
    ErrorResolutionStatus,
    OperationalSettings,
    PublicationStatus,
    ReportStatus,
    UserReportRecord,
} from '../types/admin.types'

export interface AdminStateContextValue {
    isAuthenticated: boolean
    isPreviewMode: boolean
    isLoading: boolean
    isError: boolean
    refetch: () => Promise<void>
    jobs: AdminJobRecord[]
    companies: AdminCompanyRecord[]
    sources: AdminSourceRecord[]
    runs: CollectionRunRecord[]
    errors: AdminErrorRecord[]
    reports: UserReportRecord[]
    users: AdminUserRecord[]
    analytics: AnalyticsSummary | null
    auditLogs: AuditLogRecord[]
    settings: OperationalSettings
    updateJobPublication: (
        jobId: string,
        nextStatus: PublicationStatus,
    ) => Promise<AdminActionResult>
    toggleSourceEnabled: (sourceId: string) => Promise<AdminActionResult>
    updateErrorStatus: (
        errorId: string,
        nextStatus: ErrorResolutionStatus,
    ) => Promise<AdminActionResult>
    updateReportStatus: (
        reportId: string,
        nextStatus: ReportStatus,
        notes?: string,
    ) => Promise<AdminActionResult>
    createManualJobPreview: (
        job: Omit<AdminJobRecord, 'id' | 'discoveredAt' | 'isDemo'>,
    ) => Promise<AdminActionResult>
}

export const AdminStateContext = createContext<AdminStateContextValue | null>(
    null,
)

export function useAdminState(): AdminStateContextValue {
    const ctx = useContext(AdminStateContext)
    if (!ctx) {
        throw new Error('useAdminState must be used within AdminStateProvider')
    }
    return ctx
}
