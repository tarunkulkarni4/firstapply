import { ArrowRight } from 'lucide-react'
import type { PipelineStageResult } from '../../../types/admin.types'
import StatusBadge, { type StatusTone } from '../../../components/ui/StatusBadge'
import { formatRelativeTime } from '../../../utils/formatters'

const STAGE_LABELS: Record<PipelineStageResult['stage'], string> = {
    collection: 'Collection',
    normalization: 'Normalization',
    validation: 'Validation',
    deduplication: 'Deduplication',
    publishing: 'Publishing',
}

function getStageTone(status: PipelineStageResult['status']): StatusTone {
    switch (status) {
        case 'healthy':
            return 'green'
        case 'degraded':
            return 'amber'
        case 'failed':
            return 'red'
        case 'planned':
            return 'grey'
    }
}

export default function PipelineVisualization({
    stages,
    isDemoMode,
}: {
    stages: PipelineStageResult[]
    isDemoMode: boolean
}) {
    return (
        <section
            aria-labelledby="pipeline-heading"
            className="rounded-xl border border-border bg-white p-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2
                        id="pipeline-heading"
                        className="text-sm font-bold text-brand"
                    >
                        Collection pipeline health
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                        {isDemoMode
                            ? 'Development demonstration counts derived from sample collection runs.'
                            : 'Planned 5-stage pipeline (not yet executing in production).'}
                    </p>
                </div>

                <StatusBadge
                    label={isDemoMode ? 'Dev fixture' : 'Planned'}
                    tone={isDemoMode ? 'amber' : 'grey'}
                />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
                {stages.map((stage, idx) => (
                    <div
                        key={stage.stage}
                        className="relative flex flex-col justify-between rounded-lg border border-border bg-background-soft p-3.5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-brand">
                                {STAGE_LABELS[stage.stage]}
                            </span>
                            {idx < stages.length - 1 && (
                                <ArrowRight
                                    size={13}
                                    className="hidden text-muted md:block"
                                    aria-hidden="true"
                                />
                            )}
                        </div>

                        <div className="mt-2">
                            <StatusBadge
                                label={
                                    stage.status.charAt(0).toUpperCase() +
                                    stage.status.slice(1)
                                }
                                tone={getStageTone(stage.status)}
                            />
                        </div>

                        <dl className="mt-3 space-y-1 text-[11px] text-muted">
                            <div className="flex justify-between">
                                <dt>Processed</dt>
                                <dd className="font-medium text-brand">
                                    {stage.processed}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt>Failed</dt>
                                <dd className="font-medium text-brand">
                                    {stage.failed}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt>Skipped</dt>
                                <dd className="font-medium text-brand">
                                    {stage.skipped}
                                </dd>
                            </div>
                            <div className="flex justify-between pt-1 border-t border-border">
                                <dt>Last run</dt>
                                <dd className="font-medium text-brand">
                                    {stage.lastExecutedAt
                                        ? formatRelativeTime(
                                              stage.lastExecutedAt,
                                          )
                                        : 'Unavailable'}
                                </dd>
                            </div>
                        </dl>
                    </div>
                ))}
            </div>
        </section>
    )
}
