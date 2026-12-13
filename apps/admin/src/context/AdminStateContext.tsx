import { useMemo, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getProductionDefaultSettings } from '../data/devFixtures'
import { AdminStateContext } from '../hooks/useAdminState'
import { ADMIN_QUERY_KEYS, adminService } from '../services/adminService'
import type {
    AdminActionResult,
    AdminJobRecord,
    ErrorResolutionStatus,
    PublicationStatus,
    ReportStatus,
} from '../types/admin.types'

export function AdminStateProvider({ children }: { children: ReactNode }) {
    const query = useQuery({
        queryKey: ADMIN_QUERY_KEYS.dataset,
        queryFn: () => adminService.fetchOperationalSnapshot(),
        staleTime: 60 * 1000,
    })

    const [jobStatusOverrides, setJobStatusOverrides] = useState<
        Record<string, PublicationStatus>
    >({})
    const [manualJobs, setManualJobs] = useState<AdminJobRecord[]>([])
    const [sourceToggleOverrides, setSourceToggleOverrides] = useState<
        Record<string, boolean>
    >({})
    const [errorStatusOverrides, setErrorStatusOverrides] = useState<
        Record<string, ErrorResolutionStatus>
    >({})
    const [reportOverrides, setReportOverrides] = useState<
        Record<string, { status: ReportStatus; notes?: string }>
    >({})

    const isPreviewMode = import.meta.env.DEV && (query.data?.isDemoMode ?? true)
    // Production never uses a fake authenticated session.
    const isAuthenticated = false

    const jobs = useMemo(() => {
        const base = query.data?.jobs ?? []
        const combined = [...manualJobs, ...base]
        return combined.map((job) => {
            const override = jobStatusOverrides[job.id]
            return override ? { ...job, publicationStatus: override } : job
        })
    }, [query.data?.jobs, manualJobs, jobStatusOverrides])

    const companies = useMemo(
        () => query.data?.companies ?? [],
        [query.data?.companies],
    )

    const sources = useMemo(() => {
        const base = query.data?.sources ?? []
        return base.map((source) =>
            source.id in sourceToggleOverrides
                ? {
                      ...source,
                      collectionEnabled: sourceToggleOverrides[source.id],
                  }
                : source,
        )
    }, [query.data?.sources, sourceToggleOverrides])

    const runs = useMemo(() => query.data?.runs ?? [], [query.data?.runs])

    const errors = useMemo(() => {
        const base = query.data?.errors ?? []
        return base.map((err) => {
            const override = errorStatusOverrides[err.id]
            return override ? { ...err, resolutionStatus: override } : err
        })
    }, [query.data?.errors, errorStatusOverrides])

    const reports = useMemo(() => {
        const base = query.data?.reports ?? []
        return base.map((rep) => {
            const override = reportOverrides[rep.id]
            return override
                ? {
                      ...rep,
                      status: override.status,
                      resolutionNotes: override.notes ?? rep.resolutionNotes,
                  }
                : rep
        })
    }, [query.data?.reports, reportOverrides])

    const users = useMemo(() => query.data?.users ?? [], [query.data?.users])
    const analytics = query.data?.analytics ?? null
    const auditLogs = useMemo(
        () => query.data?.auditLogs ?? [],
        [query.data?.auditLogs],
    )
    const settings = useMemo(
        () => query.data?.settings ?? getProductionDefaultSettings(),
        [query.data?.settings],
    )

    async function updateJobPublication(
        jobId: string,
        nextStatus: PublicationStatus,
    ): Promise<AdminActionResult> {
        if (!isPreviewMode) {
            return adminService.updateJobPublicationStatus()
        }

        setJobStatusOverrides((prev) => ({ ...prev, [jobId]: nextStatus }))
        return {
            status: 'preview_updated',
            message: `Updated publication status to "${nextStatus}" in temporary development preview (not persisted).`,
        }
    }

    async function toggleSourceEnabled(
        sourceId: string,
    ): Promise<AdminActionResult> {
        if (!isPreviewMode) {
            return adminService.toggleSourceCollection()
        }

        const current = sources.find((s) => s.id === sourceId)
        setSourceToggleOverrides((prev) => ({
            ...prev,
            [sourceId]: !(current?.collectionEnabled ?? false),
        }))
        return {
            status: 'preview_updated',
            message:
                'Toggled source collection state in temporary development preview (not persisted).',
        }
    }

    async function updateErrorStatus(
        errorId: string,
        nextStatus: ErrorResolutionStatus,
    ): Promise<AdminActionResult> {
        if (!isPreviewMode) {
            return adminService.updateErrorResolution()
        }

        setErrorStatusOverrides((prev) => ({ ...prev, [errorId]: nextStatus }))
        return {
            status: 'preview_updated',
            message: `Marked error as "${nextStatus}" in temporary development preview (not persisted). Note: acknowledging does not fix the underlying cause.`,
        }
    }

    async function updateReportStatus(
        reportId: string,
        nextStatus: ReportStatus,
        notes?: string,
    ): Promise<AdminActionResult> {
        if (!isPreviewMode) {
            return adminService.updateReportStatus()
        }

        setReportOverrides((prev) => ({
            ...prev,
            [reportId]: { status: nextStatus, notes },
        }))
        return {
            status: 'preview_updated',
            message: `Updated report status to "${nextStatus}" in temporary development preview (not persisted).`,
        }
    }

    async function createManualJobPreview(
        jobInput: Omit<AdminJobRecord, 'id' | 'discoveredAt' | 'isDemo'>,
    ): Promise<AdminActionResult> {
        if (!isPreviewMode) {
            return adminService.submitManualJob()
        }

        const newJob: AdminJobRecord = {
            ...jobInput,
            id: `demo-manual-${Date.now()}`,
            discoveredAt: new Date().toISOString(),
            isDemo: true,
        }
        setManualJobs((prev) => [newJob, ...prev])
        return {
            status: 'preview_updated',
            message: `Added "${newJob.title}" (${newJob.publicationStatus}) to temporary development preview (not persisted).`,
        }
    }

    return (
        <AdminStateContext.Provider
            value={{
                isAuthenticated,
                isPreviewMode,
                isLoading: query.isLoading,
                isError: query.isError,
                refetch: async () => {
                    await query.refetch()
                },
                jobs,
                companies,
                sources,
                runs,
                errors,
                reports,
                users,
                analytics,
                auditLogs,
                settings,
                updateJobPublication,
                toggleSourceEnabled,
                updateErrorStatus,
                updateReportStatus,
                createManualJobPreview,
            }}
        >
            {children}
        </AdminStateContext.Provider>
    )
}
