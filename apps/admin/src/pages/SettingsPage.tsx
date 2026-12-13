import { useEffect } from 'react'
import PageHeader from '../components/ui/PageHeader'
import { UnavailableBanner } from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import { useAdminState } from '../hooks/useAdminState'

export default function SettingsPage() {
    const { settings } = useAdminState()

    useEffect(() => {
        document.title = 'Settings — FirstApply Admin'
    }, [])

    return (
        <div className="space-y-6">
            <PageHeader
                title="Operational settings"
                description="Planned collection scheduling, validation policies, and non-secret environment status."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Settings' },
                ]}
            />

            <UnavailableBanner message="Security-sensitive operational settings cannot be modified from the frontend until backend enforcement is connected." />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-border bg-white p-5 space-y-3 text-xs">
                    <h2 className="text-sm font-bold text-brand">
                        Collection &amp; scheduling policy
                    </h2>
                    <div>
                        <p className="text-muted">Planned schedule</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.plannedSchedule}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted">Default frequency</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.defaultFrequency}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted">Retry policy</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.retryPolicy}
                        </p>
                    </div>
                </section>

                <section className="rounded-xl border border-border bg-white p-5 space-y-3 text-xs">
                    <h2 className="text-sm font-bold text-brand">
                        Validation, expiration &amp; publishing
                    </h2>
                    <div>
                        <p className="text-muted">Job expiration policy</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.jobExpirationPolicy}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted">Validation configuration</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.validationPolicy}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted">Publishing policy</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.publishingPolicy}
                        </p>
                    </div>
                </section>

                <section className="rounded-xl border border-border bg-white p-5 space-y-3 text-xs">
                    <h2 className="text-sm font-bold text-brand">
                        Notification integration status
                    </h2>
                    <div>
                        <p className="text-muted">Email notifications</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.emailNotificationStatus}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted">WhatsApp notifications</p>
                        <p className="mt-0.5 font-medium text-brand">
                            {settings.whatsappNotificationStatus}
                        </p>
                    </div>
                </section>

                <section className="rounded-xl border border-border bg-white p-5 space-y-3 text-xs">
                    <h2 className="text-sm font-bold text-brand">
                        Environment status (non-secret)
                    </h2>
                    <div className="flex items-center justify-between">
                        <span className="text-muted">Build mode</span>
                        <StatusBadge
                            label={settings.environmentMode}
                            tone="blue"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-muted">Supabase connection</span>
                        <StatusBadge
                            label={
                                settings.supabaseConnected
                                    ? 'Connected'
                                    : 'Not connected'
                            }
                            tone={
                                settings.supabaseConnected ? 'green' : 'grey'
                            }
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-muted">Admin authentication</span>
                        <StatusBadge
                            label={
                                settings.authConfigured
                                    ? 'Configured'
                                    : 'Not configured'
                            }
                            tone={settings.authConfigured ? 'green' : 'grey'}
                        />
                    </div>
                </section>
            </div>
        </div>
    )
}
