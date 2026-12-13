import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import LoginPage from '../../../pages/LoginPage'
import { BookmarkButton } from '../../bookmarks'
import { TagInputField, WorkspaceProvider } from '../../profile'
import JobCard from '../components/JobCard'
import JobFilters from '../components/JobFilters'
import { getDemoJobs } from '../data/demoJobs'

describe('Public website UI component interactions', () => {
    const demoJobs = getDemoJobs(new Date('2026-12-12T12:00:00Z'))

    it('renders JobCard with disabled apply for demo jobs and enabled apply for valid non-demo active jobs', () => {
        render(
            <MemoryRouter>
                <WorkspaceProvider>
                    <JobCard job={demoJobs[0]} />
                </WorkspaceProvider>
            </MemoryRouter>,
        )

        expect(
            screen.getByRole('link', { name: demoJobs[0].title }),
        ).toHaveAttribute('href', `/jobs/${demoJobs[0].id}`)
        expect(
            screen.getByRole('link', { name: /view details/i }),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('button', { name: /demo link disabled/i }),
        ).toBeDisabled()

        render(
            <MemoryRouter>
                <WorkspaceProvider>
                    <JobCard
                        job={{
                            ...demoJobs[0],
                            id: 'real-1',
                            isDemo: false,
                            status: 'active',
                            applyUrl: 'https://careers.example.com/apply/real-1',
                        }}
                    />
                </WorkspaceProvider>
            </MemoryRouter>,
        )

        const applyLink = screen.getByRole('link', { name: /apply now/i })
        expect(applyLink).toHaveAttribute(
            'href',
            'https://careers.example.com/apply/real-1',
        )
        expect(applyLink).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('handles JobFilters selection and aria-pressed state', () => {
        const onSelect = vi.fn()
        render(
            <JobFilters
                selectedCategory="all"
                onSelectCategory={onSelect}
            />,
        )

        const remoteBtn = screen.getByRole('button', { name: 'Remote' })
        expect(remoteBtn).toHaveAttribute('aria-pressed', 'false')
        fireEvent.click(remoteBtn)
        expect(onSelect).toHaveBeenCalledWith('remote')
    })

    it('renders BookmarkButton auth_required link with redirect and saved toggle in preview', () => {
        const onToggle = vi.fn()
        render(
            <MemoryRouter initialEntries={['/jobs?workMode=remote']}>
                <BookmarkButton
                    jobId="job-1"
                    jobTitle="Frontend Engineer"
                    state="auth_required"
                />
                <BookmarkButton
                    jobId="job-2"
                    jobTitle="Backend Engineer"
                    state="not_saved"
                    isPreviewMode
                    onToggle={onToggle}
                />
            </MemoryRouter>,
        )

        expect(
            screen.getByRole('link', {
                name: /sign in to bookmark frontend engineer/i,
            }),
        ).toHaveAttribute(
            'href',
            '/login?redirect=%2Fjobs%3FworkMode%3Dremote',
        )

        const saveBtn = screen.getByRole('button', {
            name: /save backend engineer/i,
        })
        fireEvent.click(saveBtn)
        expect(onToggle).toHaveBeenCalledWith('job-2')
    })

    it('supports adding, preventing duplicates, and removing tags in TagInputField', () => {
        const onChange = vi.fn()
        render(
            <TagInputField
                id="skills-input"
                label="Skills"
                placeholder="Add skill"
                items={['React']}
                maxItems={5}
                onChange={onChange}
            />,
        )

        const input = screen.getByRole('textbox', { name: 'Skills' })
        fireEvent.change(input, { target: { value: 'react' } })
        fireEvent.click(screen.getByRole('button', { name: /add/i }))
        expect(screen.getByRole('alert')).toHaveTextContent(/already added/i)
        expect(onChange).not.toHaveBeenCalled()

        fireEvent.change(input, { target: { value: 'TypeScript' } })
        fireEvent.click(screen.getByRole('button', { name: /add/i }))
        expect(onChange).toHaveBeenCalledWith(['React', 'TypeScript'])
    })

    it('validates LoginPage form and displays honest unavailable feedback on submit', async () => {
        render(
            <MemoryRouter initialEntries={['/login?redirect=%2Fjobs']}>
                <LoginPage />
            </MemoryRouter>,
        )

        fireEvent.change(screen.getByLabelText(/email address/i), {
            target: { value: 'user@example.com' },
        })
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'password1234' },
        })
        fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }))

        await waitFor(() => {
            expect(screen.getByRole('status')).toHaveTextContent(
                /authentication is not yet enabled/i,
            )
        })
    })
})
