import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { RotateCcw } from 'lucide-react'
import { primaryPlatforms } from '../config/sources'
import { AuthFeedback } from '../features/auth'
import {
    COMPANY_TYPE_VALUES,
    EMPLOYMENT_TYPE_VALUES,
    EXPERIENCE_LEVEL_VALUES,
    MAX_PREFERRED_LOCATIONS,
    MAX_PREFERRED_ROLES,
    MAX_PREFERRED_SKILLS,
    WORK_MODE_VALUES,
    jobPreferencesSchema,
    useWorkspace,
    type JobPreferencesFormValues,
    type WorkspaceActionResult,
} from '../features/profile'
import TagInputField from '../features/profile/components/TagInputField'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

const ROLE_SUGGESTIONS = [
    'Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Data Analyst',
    'QA Engineer',
]

const SKILL_SUGGESTIONS = ['React', 'TypeScript', 'Python', 'SQL', 'Node.js']

const LOCATION_SUGGESTIONS = ['Remote', 'Bengaluru', 'Hyderabad', 'Pune', 'Mumbai']

const WORK_MODE_LABELS: Record<(typeof WORK_MODE_VALUES)[number], string> = {
    remote: 'Remote',
    hybrid: 'Hybrid',
    onsite: 'Onsite',
}

const EMPLOYMENT_LABELS: Record<
    (typeof EMPLOYMENT_TYPE_VALUES)[number],
    string
> = {
    full_time: 'Full-time',
    part_time: 'Part-time',
    internship: 'Internship',
    contract: 'Contract',
    freelance: 'Freelance',
    apprenticeship: 'Apprenticeship',
}

const COMPANY_TYPE_LABELS: Record<
    (typeof COMPANY_TYPE_VALUES)[number],
    string
> = {
    startup: 'Startups',
    mnc: 'MNCs',
    product: 'Product',
    service: 'Service',
    agency: 'Agency',
    nonprofit: 'Non-profit',
    government: 'Government',
    other: 'Other',
}

function toggleEnumItem<T extends string>(items: T[], value: T): T[] {
    return items.includes(value)
        ? items.filter((item) => item !== value)
        : [...items, value]
}

export default function JobPreferencesPage() {
    const { preferences, updatePreferences } = useWorkspace()
    const [actionResult, setActionResult] =
        useState<WorkspaceActionResult | null>(null)

    useEffect(() => {
        document.title = 'Job Preferences — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const defaultValues: JobPreferencesFormValues = {
        preferredRoles: preferences?.preferredRoles ?? [],
        skills: preferences?.skills ?? [],
        experienceLevel: preferences?.experienceLevel ?? 'unspecified',
        yearsOfExperience: preferences?.yearsOfExperience ?? null,
        preferredLocations: preferences?.preferredLocations ?? [],
        preferredWorkModes: preferences?.preferredWorkModes ?? [],
        preferredEmploymentTypes: preferences?.preferredEmploymentTypes ?? [],
        preferredCompanyTypes: preferences?.preferredCompanyTypes ?? [],
        preferredSourceIds: preferences?.preferredSourceIds ?? [],
    }

    const {
        control,
        register,
        reset,
        handleSubmit,
        formState: { errors, isDirty, isSubmitting },
    } = useForm<JobPreferencesFormValues>({
        resolver: zodResolver(jobPreferencesSchema),
        values: defaultValues,
    })

    async function onSubmit(values: JobPreferencesFormValues) {
        setActionResult(null)
        const result = await updatePreferences(values)
        setActionResult(result)
        if (result.status === 'preview_saved') {
            reset(values)
        }
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                    Job preferences
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Customize the roles, skills, work modes, and locations you
                    care about. All fields are optional.
                </p>
            </header>

            {actionResult && (
                <AuthFeedback
                    result={{
                        status:
                            actionResult.status === 'error'
                                ? 'error'
                                : 'unavailable',
                        message: actionResult.message,
                    }}
                />
            )}

            <form
                noValidate
                onSubmit={(event) => {
                    void handleSubmit(onSubmit)(event)
                }}
                className="space-y-6"
            >
                {/* Preferred Roles */}
                <section className="rounded-2xl border border-border bg-white p-6">
                    <h2 className="text-base font-bold text-brand">
                        Preferred job roles
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                        Add custom role titles or pick from common examples.
                    </p>
                    <div className="mt-4">
                        <Controller
                            control={control}
                            name="preferredRoles"
                            render={({ field }) => (
                                <TagInputField
                                    id="pref-roles"
                                    label="Roles"
                                    placeholder="e.g. Frontend Engineer"
                                    items={field.value}
                                    suggestions={ROLE_SUGGESTIONS}
                                    maxItems={MAX_PREFERRED_ROLES}
                                    onChange={field.onChange}
                                    error={errors.preferredRoles?.message}
                                />
                            )}
                        />
                    </div>
                </section>

                {/* Skills */}
                <section className="rounded-2xl border border-border bg-white p-6">
                    <h2 className="text-base font-bold text-brand">Skills</h2>
                    <p className="mt-1 text-xs text-muted">
                        Add technologies, tools, or domains you work with.
                    </p>
                    <div className="mt-4">
                        <Controller
                            control={control}
                            name="skills"
                            render={({ field }) => (
                                <TagInputField
                                    id="pref-skills"
                                    label="Skills"
                                    placeholder="e.g. TypeScript"
                                    items={field.value}
                                    suggestions={SKILL_SUGGESTIONS}
                                    maxItems={MAX_PREFERRED_SKILLS}
                                    onChange={field.onChange}
                                    error={errors.skills?.message}
                                />
                            )}
                        />
                    </div>
                </section>

                {/* Experience */}
                <section className="rounded-2xl border border-border bg-white p-6">
                    <h2 className="text-base font-bold text-brand">
                        Experience
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                        Optionally specify your experience level and years.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div className="flex flex-wrap gap-3">
                            {EXPERIENCE_LEVEL_VALUES.map((level) => (
                                <label
                                    key={level}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-brand"
                                >
                                    <input
                                        type="radio"
                                        value={level}
                                        {...register('experienceLevel')}
                                        className="accent-brand"
                                    />
                                    <span className="capitalize">
                                        {level === 'unspecified'
                                            ? 'No preference'
                                            : level}
                                    </span>
                                </label>
                            ))}
                        </div>

                        <div className="max-w-xs">
                            <label
                                htmlFor="pref-years"
                                className="block text-xs font-semibold text-brand"
                            >
                                Years of experience (optional)
                            </label>
                            <input
                                id="pref-years"
                                type="number"
                                min={0}
                                max={50}
                                step={0.5}
                                placeholder="Leave blank if unspecified"
                                {...register('yearsOfExperience', {
                                    setValueAs: (v: string) =>
                                        v === '' || v === null
                                            ? null
                                            : Number(v),
                                })}
                                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-brand"
                            />
                            {errors.yearsOfExperience && (
                                <p
                                    role="alert"
                                    className="mt-1 text-xs font-medium text-red-700"
                                >
                                    {errors.yearsOfExperience.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Locations & Work Mode */}
                <section className="rounded-2xl border border-border bg-white p-6 space-y-6">
                    <div>
                        <h2 className="text-base font-bold text-brand">
                            Preferred locations &amp; work mode
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            Add preferred cities or countries without sharing
                            precise device location.
                        </p>
                    </div>

                    <Controller
                        control={control}
                        name="preferredLocations"
                        render={({ field }) => (
                            <TagInputField
                                id="pref-locations"
                                label="Locations"
                                placeholder="e.g. Bengaluru"
                                items={field.value}
                                suggestions={LOCATION_SUGGESTIONS}
                                maxItems={MAX_PREFERRED_LOCATIONS}
                                onChange={field.onChange}
                                error={errors.preferredLocations?.message}
                            />
                        )}
                    />

                    <div>
                        <p className="text-xs font-semibold text-brand">
                            Work mode (leave all unchecked for no preference)
                        </p>
                        <Controller
                            control={control}
                            name="preferredWorkModes"
                            render={({ field }) => (
                                <div className="mt-2.5 flex flex-wrap gap-2.5">
                                    {WORK_MODE_VALUES.map((mode) => (
                                        <label
                                            key={mode}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-brand"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={field.value.includes(
                                                    mode,
                                                )}
                                                onChange={() =>
                                                    field.onChange(
                                                        toggleEnumItem(
                                                            field.value,
                                                            mode,
                                                        ),
                                                    )
                                                }
                                                className="accent-brand"
                                            />
                                            <span>{WORK_MODE_LABELS[mode]}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        />
                    </div>
                </section>

                {/* Employment & Company Type */}
                <section className="rounded-2xl border border-border bg-white p-6 space-y-6">
                    <div>
                        <h2 className="text-base font-bold text-brand">
                            Employment &amp; company preferences
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            Leave unchecked if you have no preference.
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-brand">
                            Employment type
                        </p>
                        <Controller
                            control={control}
                            name="preferredEmploymentTypes"
                            render={({ field }) => (
                                <div className="mt-2.5 flex flex-wrap gap-2.5">
                                    {EMPLOYMENT_TYPE_VALUES.map((emp) => (
                                        <label
                                            key={emp}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-brand"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={field.value.includes(
                                                    emp,
                                                )}
                                                onChange={() =>
                                                    field.onChange(
                                                        toggleEnumItem(
                                                            field.value,
                                                            emp,
                                                        ),
                                                    )
                                                }
                                                className="accent-brand"
                                            />
                                            <span>
                                                {EMPLOYMENT_LABELS[emp]}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        />
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-brand">
                            Company type
                        </p>
                        <Controller
                            control={control}
                            name="preferredCompanyTypes"
                            render={({ field }) => (
                                <div className="mt-2.5 flex flex-wrap gap-2.5">
                                    {COMPANY_TYPE_VALUES.map((co) => (
                                        <label
                                            key={co}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-brand"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={field.value.includes(
                                                    co,
                                                )}
                                                onChange={() =>
                                                    field.onChange(
                                                        toggleEnumItem(
                                                            field.value,
                                                            co,
                                                        ),
                                                    )
                                                }
                                                className="accent-brand"
                                            />
                                            <span>
                                                {COMPANY_TYPE_LABELS[co]}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        />
                    </div>
                </section>

                {/* Preferred Sources */}
                <section className="rounded-2xl border border-border bg-white p-6">
                    <h2 className="text-base font-bold text-brand">
                        Preferred job sources (optional)
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                        Planned source integrations are still being connected.
                        Selecting sources here prepares your future feed filter.
                    </p>
                    <Controller
                        control={control}
                        name="preferredSourceIds"
                        render={({ field }) => (
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                {primaryPlatforms.map((platform) => (
                                    <label
                                        key={platform.id}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-brand"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={field.value.includes(
                                                platform.id,
                                            )}
                                            onChange={() =>
                                                field.onChange(
                                                    toggleEnumItem(
                                                        field.value,
                                                        platform.id,
                                                    ),
                                                )
                                            }
                                            className="accent-brand"
                                        />
                                        <span>{platform.name}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    />
                </section>

                {/* Save / Discard bar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted">
                        {isDirty
                            ? 'You have unsaved preference changes.'
                            : 'All changes up to date.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            disabled={!isDirty || isSubmitting}
                            onClick={() => {
                                reset(defaultValues)
                                setActionResult(null)
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-4 py-2.5 text-xs font-medium text-brand transition-colors hover:border-neutral-400 disabled:opacity-50"
                        >
                            <RotateCcw size={13} aria-hidden="true" />
                            <span>Discard changes</span>
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                        >
                            {isSubmitting ? 'Saving...' : 'Save changes'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}
