import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Bell, Mail, Smartphone } from 'lucide-react'
import { AuthFeedback } from '../features/auth'
import {
    NOTIFICATION_FREQUENCY_VALUES,
    notificationPreferencesSchema,
    useWorkspace,
    type NotificationPreferencesFormValues,
    type WorkspaceActionResult,
} from '../features/profile'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

const FREQUENCY_LABELS: Record<
    (typeof NOTIFICATION_FREQUENCY_VALUES)[number],
    string
> = {
    instant: 'As soon as discovered',
    daily_digest: 'Daily digest',
    weekly_digest: 'Weekly digest',
}

export default function NotificationsPage() {
    const { notifications, updateNotifications } = useWorkspace()
    const [actionResult, setActionResult] =
        useState<WorkspaceActionResult | null>(null)

    useEffect(() => {
        document.title = 'Notifications — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const defaultValues: NotificationPreferencesFormValues = {
        emailMatchingJobs: notifications?.emailMatchingJobs ?? false,
        emailClosingSoon: notifications?.emailClosingSoon ?? false,
        emailFrequency: notifications?.emailFrequency ?? 'daily_digest',
        whatsappMatchingAlerts: notifications?.whatsappMatchingAlerts ?? false,
        whatsappEarlyAlerts: notifications?.whatsappEarlyAlerts ?? false,
        whatsappIncludeDirectLinks:
            notifications?.whatsappIncludeDirectLinks ?? true,
    }

    const {
        register,
        reset,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm<NotificationPreferencesFormValues>({
        resolver: zodResolver(notificationPreferencesSchema),
        values: defaultValues,
    })

    async function onSubmit(values: NotificationPreferencesFormValues) {
        setActionResult(null)
        const result = await updateNotifications(values)
        setActionResult(result)
        if (result.status === 'preview_saved') {
            reset(values)
        }
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                    Notifications
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Configure how you would like to receive job alerts once
                    notification delivery is connected.
                </p>
            </header>

            <div
                role="note"
                className="rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted"
            >
                Email and WhatsApp notification services are planned and not
                currently active. No messages or alerts are sent at this stage.
            </div>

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
                onSubmit={(event) => {
                    void handleSubmit(onSubmit)(event)
                }}
                className="space-y-6"
            >
                {/* Email notifications */}
                <section className="rounded-2xl border border-border bg-white p-6 space-y-4">
                    <div className="flex items-center gap-2.5">
                        <Mail size={18} className="text-brand" aria-hidden="true" />
                        <h2 className="text-base font-bold text-brand">
                            Email notifications
                        </h2>
                    </div>

                    <div className="space-y-3">
                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                            <input
                                type="checkbox"
                                {...register('emailMatchingJobs')}
                                className="mt-1 accent-brand"
                            />
                            <div>
                                <span className="font-medium text-brand">
                                    New matching opportunities
                                </span>
                                <p className="text-xs text-muted">
                                    Receive alerts when new roles match your job
                                    preferences.
                                </p>
                            </div>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                            <input
                                type="checkbox"
                                {...register('emailClosingSoon')}
                                className="mt-1 accent-brand"
                            />
                            <div>
                                <span className="font-medium text-brand">
                                    Closing-soon reminders
                                </span>
                                <p className="text-xs text-muted">
                                    Reminders for saved jobs whose application
                                    deadlines are approaching.
                                </p>
                            </div>
                        </label>
                    </div>

                    <div className="border-t border-border pt-4">
                        <label
                            htmlFor="email-frequency"
                            className="block text-xs font-semibold text-brand"
                        >
                            Notification frequency
                        </label>
                        <select
                            id="email-frequency"
                            {...register('emailFrequency')}
                            className="mt-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-brand outline-none focus:border-brand"
                        >
                            {NOTIFICATION_FREQUENCY_VALUES.map((freq) => (
                                <option key={freq} value={freq}>
                                    {FREQUENCY_LABELS[freq]}
                                </option>
                            ))}
                        </select>
                    </div>
                </section>

                {/* WhatsApp planned premium notifications */}
                <section className="rounded-2xl bg-brand p-6 text-white space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <Smartphone size={18} aria-hidden="true" />
                            <h2 className="text-base font-bold">
                                WhatsApp notifications
                            </h2>
                        </div>
                        <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
                            Coming soon
                        </span>
                    </div>

                    <p className="text-xs leading-relaxed text-neutral-400">
                        Planned alerts will deliver relevant job details and the
                        direct original application link straight to your phone,
                        without requiring a return visit to FirstApply.
                    </p>

                    <div className="space-y-3 pt-1">
                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                            <input
                                type="checkbox"
                                {...register('whatsappMatchingAlerts')}
                                className="mt-1 accent-white"
                            />
                            <div>
                                <span className="font-medium text-white">
                                    Matching job alerts
                                </span>
                                <p className="text-xs text-neutral-400">
                                    Alerts tailored to your preferred roles and
                                    skills.
                                </p>
                            </div>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                            <input
                                type="checkbox"
                                {...register('whatsappEarlyAlerts')}
                                className="mt-1 accent-white"
                            />
                            <div>
                                <span className="font-medium text-white">
                                    Early opportunity notifications
                                </span>
                                <p className="text-xs text-neutral-400">
                                    Receive newly discovered opportunities soon
                                    after indexing.
                                </p>
                            </div>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                            <input
                                type="checkbox"
                                {...register('whatsappIncludeDirectLinks')}
                                className="mt-1 accent-white"
                            />
                            <div>
                                <span className="font-medium text-white">
                                    Direct original application links
                                </span>
                                <p className="text-xs text-neutral-400">
                                    Include the validated original application
                                    URL inside each alert.
                                </p>
                            </div>
                        </label>
                    </div>
                </section>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                    >
                        <Bell size={14} aria-hidden="true" />
                        <span>
                            {isSubmitting
                                ? 'Saving...'
                                : 'Save notification preferences'}
                        </span>
                    </button>
                </div>
            </form>
        </div>
    )
}
