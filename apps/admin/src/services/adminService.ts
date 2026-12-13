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
    OperationalSettings,
    UserReportRecord,
} from '../types/admin.types'
import {
    getDevOperationalDataset,
    getProductionDefaultSettings,
} from '../data/devFixtures'

export const ADMIN_QUERY_KEYS = {
    dataset: ['admin', 'dataset'] as const,
    jobs: ['admin', 'jobs'] as const,
    companies: ['admin', 'companies'] as const,
    sources: ['admin', 'sources'] as const,
    runs: ['admin', 'collection-runs'] as const,
    errors: ['admin', 'errors'] as const,
    reports: ['admin', 'reports'] as const,
    users: ['admin', 'users'] as const,
    analytics: ['admin', 'analytics'] as const,
    auditLogs: ['admin', 'audit-logs'] as const,
    settings: ['admin', 'settings'] as const,
} as const

export interface AdminDatasetSnapshot {
    isDemoMode: boolean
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
}

const BACKEND_UNAVAILABLE_MESSAGE =
    'Backend administrative services and Supabase authorization are not yet connected. No operational changes were persisted.'

/**
 * Typed service boundaries for all administrative operations.
 * In production builds, returns empty operational datasets and honest unavailable responses
 * until trusted backend endpoints and admin authorization are implemented.
 */
export const adminService = {
    async fetchOperationalSnapshot(): Promise<AdminDatasetSnapshot> {
        if (import.meta.env.DEV) {
            const dev = getDevOperationalDataset()
            return {
                isDemoMode: true,
                ...dev,
            }
        }

        return {
            isDemoMode: false,
            jobs: [],
            companies: [],
            sources: [],
            runs: [],
            errors: [],
            reports: [],
            users: [],
            analytics: null,
            auditLogs: [],
            settings: getProductionDefaultSettings(),
        }
    },

    async signInAdmin(payload: {
        email: string
        password: string
    }): Promise<AdminActionResult> {
        void payload
        return {
            status: 'unavailable',
            message:
                'Administrator authentication is not yet connected. Access requires trusted backend role verification.',
        }
    },

    async updateJobPublicationStatus(): Promise<AdminActionResult> {
        return {
            status: 'unavailable',
            message: BACKEND_UNAVAILABLE_MESSAGE,
        }
    },

    async toggleSourceCollection(): Promise<AdminActionResult> {
        return {
            status: 'unavailable',
            message: BACKEND_UNAVAILABLE_MESSAGE,
        }
    },

    async requestCollectionRun(): Promise<AdminActionResult> {
        return {
            status: 'unavailable',
            message:
                'Collection run triggers are unavailable until backend orchestration and GitHub Actions integration are connected.',
        }
    },

    async updateErrorResolution(): Promise<AdminActionResult> {
        return {
            status: 'unavailable',
            message: BACKEND_UNAVAILABLE_MESSAGE,
        }
    },

    async updateReportStatus(): Promise<AdminActionResult> {
        return {
            status: 'unavailable',
            message: BACKEND_UNAVAILABLE_MESSAGE,
        }
    },

    async submitManualJob(): Promise<AdminActionResult> {
        return {
            status: 'unavailable',
            message: BACKEND_UNAVAILABLE_MESSAGE,
        }
    },
}
