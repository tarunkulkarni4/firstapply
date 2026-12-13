/**
 * Domain contracts for FirstApply Admin.
 * Compatible with apps/web domain concepts and documented for future extraction
 * into a shared workspace package once backend integration begins.
 */

export type WorkMode = 'remote' | 'hybrid' | 'onsite'

export type EmploymentType =
    | 'full_time'
    | 'part_time'
    | 'internship'
    | 'contract'
    | 'freelance'
    | 'apprenticeship'

export type CompanyType =
    | 'startup'
    | 'mnc'
    | 'product'
    | 'service'
    | 'agency'
    | 'nonprofit'
    | 'government'
    | 'other'

export type EntryType = 'automatic' | 'manual'

export type PublicationStatus =
    | 'draft'
    | 'pending_review'
    | 'published'
    | 'rejected'
    | 'unpublished'
    | 'archived'

export type AvailabilityStatus = 'active' | 'closed' | 'expired' | 'unknown'

export type DuplicateOutcome =
    | 'unique'
    | 'duplicate_candidate'
    | 'confirmed_duplicate'

export interface ValidationIssue {
    field: string
    severity: 'warning' | 'error'
    message: string
}

export interface AdminJobRecord {
    id: string
    title: string
    description: string | null
    companyId: string | null
    companyName: string
    sourceId: string
    sourceName: string
    externalJobId: string | null
    sourceUrl: string | null
    applyUrl: string | null
    location: string | null
    country: string | null
    workMode: WorkMode | null
    employmentType: EmploymentType | null
    experienceMinYears: number | null
    experienceMaxYears: number | null
    skills: string[]
    salaryMin: number | null
    salaryMax: number | null
    salaryCurrency: string | null
    salaryPeriod: 'hourly' | 'monthly' | 'yearly' | 'stipend' | null
    postedAt: string | null
    discoveredAt: string
    lastFetchedAt: string | null
    lastVerifiedAt: string | null
    applicationDeadline: string | null
    entryType: EntryType
    publicationStatus: PublicationStatus
    availabilityStatus: AvailabilityStatus
    duplicateStatus: DuplicateOutcome
    canonicalJobId: string | null
    validationIssues: ValidationIssue[]
    manualOverrideReason: string | null
    adminNotes: string | null
    rawPayloadSummary: Record<string, string | number | boolean | null> | null
    isDemo: boolean
}

export type AtsProviderType =
    | 'greenhouse'
    | 'lever'
    | 'ashby'
    | 'custom_careers'
    | 'none'

export interface AdminCompanyRecord {
    id: string
    name: string
    slug: string
    companyType: CompanyType | null
    industry: string | null
    headquarters: string | null
    country: string | null
    websiteUrl: string | null
    careersUrl: string | null
    providerType: AtsProviderType
    publicBoardId: string | null
    collectionEnabled: boolean
    lastSuccessfulCollectionAt: string | null
    lastFailedCollectionAt: string | null
    associatedSourceIds: string[]
    isDemo: boolean
}

export type SourceCategory =
    | 'job_portal'
    | 'public_ats'
    | 'company_careers'
    | 'approved_aggregator_api'
    | 'manual_publishing'

export type SourceConfigStatus =
    | 'planned'
    | 'not_configured'
    | 'configured'
    | 'disabled'

export type SourceHealthStatus = 'healthy' | 'degraded' | 'failed' | 'unknown'

export interface AdminSourceRecord {
    id: string
    name: string
    category: SourceCategory
    providerType: string
    configStatus: SourceConfigStatus
    healthStatus: SourceHealthStatus
    collectionEnabled: boolean
    collectionFrequency: string
    lastAttemptedRunAt: string | null
    lastSuccessfulRunAt: string | null
    lastFailedRunAt: string | null
    recentErrorCount: number
    quotaSummary: string | null
    integrationNotes: string
    isDemo: boolean
}

export type CollectionRunStatus =
    | 'queued'
    | 'running'
    | 'successful'
    | 'partial'
    | 'failed'
    | 'cancelled'
    | 'skipped'

export type CollectionTriggerType = 'scheduled' | 'manual' | 'retry'

export interface PipelineStageResult {
    stage:
        | 'collection'
        | 'normalization'
        | 'validation'
        | 'deduplication'
        | 'publishing'
    status: 'healthy' | 'degraded' | 'failed' | 'planned'
    processed: number
    failed: number
    skipped: number
    lastExecutedAt: string | null
}

export interface CollectionRunRecord {
    id: string
    sourceId: string
    sourceName: string
    triggerType: CollectionTriggerType
    scheduledAt: string
    startedAt: string | null
    completedAt: string | null
    durationSeconds: number | null
    status: CollectionRunStatus
    recordsFetched: number
    recordsNormalized: number
    recordsValidated: number
    duplicateRecords: number
    newlyPublished: number
    updatedJobs: number
    failedRecords: number
    failureReason: string | null
    sanitizedLogs: string[]
    stageBreakdown: PipelineStageResult[]
    isDemo: boolean
}

export type ErrorCategory =
    | 'network_failure'
    | 'api_timeout'
    | 'authentication_failure'
    | 'rate_limit'
    | 'quota_exhaustion'
    | 'invalid_response'
    | 'validation_failure'
    | 'database_failure'
    | 'duplicate_processing_failure'
    | 'publishing_failure'
    | 'unknown_failure'

export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical'

export type ErrorResolutionStatus = 'open' | 'acknowledged' | 'resolved'

export interface AdminErrorRecord {
    id: string
    sourceId: string | null
    sourceName: string | null
    runId: string | null
    category: ErrorCategory
    severity: ErrorSeverity
    sanitizedMessage: string
    firstOccurredAt: string
    lastOccurredAt: string
    occurrenceCount: number
    resolutionStatus: ErrorResolutionStatus
    isDemo: boolean
}

export type ReportCategory =
    | 'broken_link'
    | 'expired_job'
    | 'incorrect_info'
    | 'duplicate_listing'
    | 'suspicious_opportunity'
    | 'other'

export type ReportStatus = 'open' | 'under_review' | 'resolved' | 'dismissed'

export interface UserReportRecord {
    id: string
    jobId: string
    jobTitle: string
    companyName: string
    category: ReportCategory
    description: string
    submittedAt: string
    status: ReportStatus
    resolutionNotes: string | null
    isDemo: boolean
}

export type UserAccountStatus = 'active' | 'pending_verification' | 'suspended'
export type UserAccountRole = 'job_seeker' | 'admin'

export interface AdminUserRecord {
    id: string
    displayName: string | null
    email: string | null
    registeredAt: string
    accountStatus: UserAccountStatus
    role: UserAccountRole
    subscriptionStatus: 'free' | 'planned_premium'
    isDemo: boolean
}

export interface AnalyticsSummary {
    uniqueVisitors: number | null
    returningVisitors: number | null
    registeredUsers: number | null
    newRegistrations: number | null
    jobDetailViews: number | null
    searchCount: number | null
    applicationLinkClicks: number | null
    savedJobActions: number | null
    topViewedJobs: Array<{ jobId: string; title: string; views: number }>
    topSearchedRoles: Array<{ term: string; count: number }>
    trafficSources: Array<{ source: string; visits: number }>
    isDemo: boolean
}

export interface AuditLogRecord {
    id: string
    actorId: string
    action: string
    targetEntityType:
        | 'job'
        | 'company'
        | 'source'
        | 'collection_run'
        | 'report'
        | 'user'
        | 'settings'
    targetEntityId: string
    timestamp: string
    outcome: 'success' | 'rejected' | 'unavailable'
    summary: string
    isDemo: boolean
}

export interface OperationalSettings {
    plannedSchedule: string
    defaultFrequency: string
    retryPolicy: string
    jobExpirationPolicy: string
    validationPolicy: string
    publishingPolicy: string
    emailNotificationStatus: string
    whatsappNotificationStatus: string
    environmentMode: string
    supabaseConnected: boolean
    authConfigured: boolean
}

export interface PaginatedResult<T> {
    items: T[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    startIndex: number
    endIndex: number
}

export interface AdminActionResult {
    status: 'unavailable' | 'preview_updated' | 'error'
    message: string
}
