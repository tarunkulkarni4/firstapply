import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import PageHeader from '../components/ui/PageHeader'
import { UnavailableBanner } from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import {
    manualPublishSchema,
    type ManualPublishFormValues,
} from '../features/publishing/schemas/manualPublish.schema'
import { useAdminState } from '../hooks/useAdminState'
import type { PublicationStatus } from '../types/admin.types'

export default function ManualPublishingPage() {
    const { createManualJobPreview } = useAdminState()
    const [showPreview, setShowPreview] = useState(false)
    const [feedback, setFeedback] = useState<string | null>(null)
    const [targetStatus, setTargetStatus] =
        useState<PublicationStatus>('pending_review')

    useEffect(() => {
        document.title = 'Manual Publishing — FirstApply Admin'
    }, [])

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ManualPublishFormValues>({
        resolver: zodResolver(manualPublishSchema),
        mode: 'onTouched',
        defaultValues: {
            title: '',
            companyName: '',
            category: 'off_campus',
            description: '',
            employmentType: 'full_time',
            workMode: 'onsite',
            location: '',
            country: 'India',
            experienceMinYears: null,
            experienceMaxYears: null,
            skillsText: '',
            salaryMin: null,
            salaryMax: null,
            salaryCurrency: 'INR',
            salaryPeriod: 'yearly',
            postedAt: '',
            applicationDeadline: '',
            sourceUrl: '',
            applyUrl: '',
            sourceName: 'Manual Publishing',
            adminNotes: '',
        },
    })

    const watchedValues = useWatch({ control })

    async function handlePublishAction(values: ManualPublishFormValues) {
        setFeedback(null)
        const skills = values.skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)

        const res = await createManualJobPreview({
            title: values.title,
            description: values.description || null,
            companyId: null,
            companyName: values.companyName,
            sourceId: 'src-manual',
            sourceName: values.sourceName,
            externalJobId: null,
            sourceUrl: values.sourceUrl || null,
            applyUrl: values.applyUrl,
            location: values.location || null,
            country: values.country || null,
            workMode: values.workMode,
            employmentType: values.employmentType,
            experienceMinYears: values.experienceMinYears,
            experienceMaxYears: values.experienceMaxYears,
            skills,
            salaryMin: values.salaryMin,
            salaryMax: values.salaryMax,
            salaryCurrency:
                values.salaryMin !== null || values.salaryMax !== null
                    ? values.salaryCurrency || 'INR'
                    : null,
            salaryPeriod:
                values.salaryMin !== null || values.salaryMax !== null
                    ? values.salaryPeriod
                    : null,
            postedAt: values.postedAt || null,
            lastFetchedAt: new Date().toISOString(),
            lastVerifiedAt:
                targetStatus === 'published' ? new Date().toISOString() : null,
            applicationDeadline: values.applicationDeadline || null,
            entryType: 'manual',
            publicationStatus: targetStatus,
            availabilityStatus:
                targetStatus === 'published' ? 'active' : 'unknown',
            duplicateStatus: 'unique',
            canonicalJobId: null,
            validationIssues: [],
            manualOverrideReason: values.category,
            adminNotes: values.adminNotes || null,
            rawPayloadSummary: null,
        })

        setFeedback(res.message)
        if (res.status === 'preview_updated') {
            reset()
            setShowPreview(false)
        }
    }

    return (
        <div className="space-y-6">
            <PageHeader
                title="Manual job publishing"
                description="Exception-handling workflow for special hiring drives, walk-ins, off-campus drives, and verified career listings."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Manual publishing' },
                ]}
                actions={
                    <button
                        type="button"
                        onClick={() => setShowPreview((p) => !p)}
                        className="rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                    >
                        {showPreview ? 'Hide preview' : 'Preview job'}
                    </button>
                }
            />

            {feedback && <UnavailableBanner message={feedback} />}

            {showPreview && (
                <section className="rounded-xl border border-border bg-white p-5 space-y-2">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-brand">
                            {watchedValues.title || 'Untitled job'}
                        </h2>
                        <StatusBadge label="Preview" tone="blue" />
                    </div>
                    <p className="text-xs text-muted">
                        {watchedValues.companyName || 'Company not entered'} ·{' '}
                        {watchedValues.location || 'Location not mentioned'} ·{' '}
                        {watchedValues.workMode} ·{' '}
                        {watchedValues.employmentType}
                    </p>
                    <p className="whitespace-pre-line text-xs text-neutral-700">
                        {watchedValues.description ||
                            'No description provided.'}
                    </p>
                </section>
            )}

            <form
                noValidate
                onSubmit={(e) => {
                    void handleSubmit(handlePublishAction)(e)
                }}
                className="space-y-6"
            >
                <section className="rounded-xl border border-border bg-white p-5 space-y-4">
                    <h2 className="text-sm font-bold text-brand">
                        Core job details
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="mp-title"
                                className="block text-xs font-semibold text-brand"
                            >
                                Job title *
                            </label>
                            <input
                                id="mp-title"
                                type="text"
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-brand"
                                {...register('title')}
                            />
                            {errors.title && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.title.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="mp-company"
                                className="block text-xs font-semibold text-brand"
                            >
                                Company name *
                            </label>
                            <input
                                id="mp-company"
                                type="text"
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-brand"
                                {...register('companyName')}
                            />
                            {errors.companyName && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.companyName.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="mp-category"
                                className="block text-xs font-semibold text-brand"
                            >
                                Exception category
                            </label>
                            <select
                                id="mp-category"
                                className="mt-1 h-10 w-full rounded-lg border border-border bg-white px-3 text-xs font-medium text-brand"
                                {...register('category')}
                            >
                                <option value="special_drive">
                                    Special hiring drive
                                </option>
                                <option value="walk_in">
                                    Walk-in opportunity
                                </option>
                                <option value="off_campus">
                                    Off-campus drive
                                </option>
                                <option value="exceptional_opportunity">
                                    Exceptional opportunity
                                </option>
                                <option value="verified_career_listing">
                                    Manually verified career listing
                                </option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="mp-employment"
                                className="block text-xs font-semibold text-brand"
                            >
                                Employment type
                            </label>
                            <select
                                id="mp-employment"
                                className="mt-1 h-10 w-full rounded-lg border border-border bg-white px-3 text-xs font-medium text-brand"
                                {...register('employmentType')}
                            >
                                <option value="full_time">Full-time</option>
                                <option value="part_time">Part-time</option>
                                <option value="internship">Internship</option>
                                <option value="contract">Contract</option>
                                <option value="freelance">Freelance</option>
                                <option value="apprenticeship">
                                    Apprenticeship
                                </option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="mp-workmode"
                                className="block text-xs font-semibold text-brand"
                            >
                                Work mode
                            </label>
                            <select
                                id="mp-workmode"
                                className="mt-1 h-10 w-full rounded-lg border border-border bg-white px-3 text-xs font-medium text-brand"
                                {...register('workMode')}
                            >
                                <option value="onsite">Onsite</option>
                                <option value="hybrid">Hybrid</option>
                                <option value="remote">Remote</option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="mp-location"
                                className="block text-xs font-semibold text-brand"
                            >
                                Location (optional)
                            </label>
                            <input
                                id="mp-location"
                                type="text"
                                placeholder="e.g. Bengaluru"
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-brand"
                                {...register('location')}
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="mp-description"
                            className="block text-xs font-semibold text-brand"
                        >
                            Description (optional)
                        </label>
                        <textarea
                            id="mp-description"
                            rows={4}
                            className="mt-1 w-full rounded-lg border border-border p-3 text-sm outline-none focus:border-brand"
                            {...register('description')}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="mp-skills"
                            className="block text-xs font-semibold text-brand"
                        >
                            Required skills (comma-separated, optional)
                        </label>
                        <input
                            id="mp-skills"
                            type="text"
                            placeholder="React, TypeScript, SQL"
                            className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-brand"
                            {...register('skillsText')}
                        />
                    </div>
                </section>

                <section className="rounded-xl border border-border bg-white p-5 space-y-4">
                    <h2 className="text-sm font-bold text-brand">
                        Experience, compensation &amp; dates (all optional)
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <label
                                htmlFor="mp-exp-min"
                                className="block text-xs font-semibold text-brand"
                            >
                                Min experience (yrs)
                            </label>
                            <input
                                id="mp-exp-min"
                                type="number"
                                min={0}
                                max={50}
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm"
                                {...register('experienceMinYears', {
                                    setValueAs: (v: string) =>
                                        v === '' ? null : Number(v),
                                })}
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="mp-exp-max"
                                className="block text-xs font-semibold text-brand"
                            >
                                Max experience (yrs)
                            </label>
                            <input
                                id="mp-exp-max"
                                type="number"
                                min={0}
                                max={50}
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm"
                                {...register('experienceMaxYears', {
                                    setValueAs: (v: string) =>
                                        v === '' ? null : Number(v),
                                })}
                            />
                            {errors.experienceMaxYears && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.experienceMaxYears.message}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="mp-sal-min"
                                className="block text-xs font-semibold text-brand"
                            >
                                Min salary
                            </label>
                            <input
                                id="mp-sal-min"
                                type="number"
                                min={0}
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm"
                                {...register('salaryMin', {
                                    setValueAs: (v: string) =>
                                        v === '' ? null : Number(v),
                                })}
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="mp-sal-max"
                                className="block text-xs font-semibold text-brand"
                            >
                                Max salary
                            </label>
                            <input
                                id="mp-sal-max"
                                type="number"
                                min={0}
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm"
                                {...register('salaryMax', {
                                    setValueAs: (v: string) =>
                                        v === '' ? null : Number(v),
                                })}
                            />
                            {errors.salaryMax && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.salaryMax.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="mp-posted"
                                className="block text-xs font-semibold text-brand"
                            >
                                Original posting date
                            </label>
                            <input
                                id="mp-posted"
                                type="date"
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm"
                                {...register('postedAt')}
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="mp-deadline"
                                className="block text-xs font-semibold text-brand"
                            >
                                Application deadline
                            </label>
                            <input
                                id="mp-deadline"
                                type="date"
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm"
                                {...register('applicationDeadline')}
                            />
                            {errors.applicationDeadline && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.applicationDeadline.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-border bg-white p-5 space-y-4">
                    <h2 className="text-sm font-bold text-brand">
                        Source links &amp; administrative notes
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="mp-apply-url"
                                className="block text-xs font-semibold text-brand"
                            >
                                Direct application URL *
                            </label>
                            <input
                                id="mp-apply-url"
                                type="url"
                                placeholder="https://..."
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-brand"
                                {...register('applyUrl')}
                            />
                            {errors.applyUrl && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.applyUrl.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="mp-source-url"
                                className="block text-xs font-semibold text-brand"
                            >
                                Original listing URL (optional)
                            </label>
                            <input
                                id="mp-source-url"
                                type="url"
                                placeholder="https://..."
                                className="mt-1 h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-brand"
                                {...register('sourceUrl')}
                            />
                            {errors.sourceUrl && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.sourceUrl.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="mp-notes"
                            className="block text-xs font-semibold text-brand"
                        >
                            Administrative notes
                        </label>
                        <textarea
                            id="mp-notes"
                            rows={2}
                            className="mt-1 w-full rounded-lg border border-border p-3 text-sm outline-none focus:border-brand"
                            {...register('adminNotes')}
                        />
                    </div>
                </section>

                <div className="flex flex-wrap justify-end gap-2.5">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        onClick={() => setTargetStatus('draft')}
                        className="rounded-lg border border-border bg-white px-4 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                    >
                        Save draft
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        onClick={() => setTargetStatus('pending_review')}
                        className="rounded-lg border border-border bg-white px-4 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                    >
                        Submit for review
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        onClick={() => setTargetStatus('published')}
                        className="rounded-lg bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                        Publish
                    </button>
                </div>
            </form>
        </div>
    )
}
