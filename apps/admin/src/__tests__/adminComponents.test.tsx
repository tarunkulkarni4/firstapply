import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import SearchInput from '../components/ui/SearchInput'
import StatusBadge from '../components/ui/StatusBadge'
import { AdminStateProvider } from '../context/AdminStateContext'
import AuditLogsPage from '../pages/AuditLogsPage'
import ManualPublishingPage from '../pages/ManualPublishingPage'

function renderWithProviders(ui: React.ReactElement) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    })
    return render(
        <QueryClientProvider client={queryClient}>
            <AdminStateProvider>
                <MemoryRouter>{ui}</MemoryRouter>
            </AdminStateProvider>
        </QueryClientProvider>,
    )
}

describe('Admin UI components and workflows', () => {
    it('renders StatusBadge with semantic text label', () => {
        render(<StatusBadge label="healthy" tone="green" />)
        expect(screen.getByText('healthy')).toBeInTheDocument()
    })

    it('handles ConfirmDialog confirm, cancel, and Escape dismissal', () => {
        const onConfirm = vi.fn()
        const onCancel = vi.fn()

        render(
            <ConfirmDialog
                open
                title="Archive job"
                description="Are you sure?"
                confirmLabel="Archive"
                destructive
                onConfirm={onConfirm}
                onCancel={onCancel}
            />,
        )

        expect(screen.getByRole('dialog')).toBeInTheDocument()
        fireEvent.keyDown(window, { key: 'Escape' })
        expect(onCancel).toHaveBeenCalledTimes(1)

        fireEvent.click(screen.getByRole('button', { name: 'Archive' }))
        expect(onConfirm).toHaveBeenCalledTimes(1)
    })

    it('handles SearchInput typing and clear button', () => {
        const onChange = vi.fn()
        render(
            <SearchInput
                value="greenhouse"
                onChange={onChange}
                ariaLabel="Search sources"
            />,
        )

        fireEvent.click(screen.getByRole('button', { name: /clear search/i }))
        expect(onChange).toHaveBeenCalledWith('')
    })

    it('validates ManualPublishingPage required fields and shows preview', async () => {
        renderWithProviders(<ManualPublishingPage />)

        fireEvent.click(screen.getByRole('button', { name: /preview job/i }))
        expect(screen.getByText('Untitled job')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: /^publish$/i }))
        await waitFor(() => {
            expect(
                screen.getByText(/job title is required/i),
            ).toBeInTheDocument()
        })
    })

    it('renders AuditLogsPage strictly read-only without edit/delete actions', async () => {
        renderWithProviders(<AuditLogsPage />)

        await waitFor(() => {
            expect(
                screen.getByText(/audit logs are strictly read-only/i),
            ).toBeInTheDocument()
        })
        expect(
            screen.queryByRole('button', { name: /delete/i }),
        ).not.toBeInTheDocument()
        expect(
            screen.queryByRole('button', { name: /edit/i }),
        ).not.toBeInTheDocument()
    })
})
