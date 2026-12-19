import { API_URL } from 'src/modules/community/services/groups.service'

/** Hides the public jobs page and its nav link; admins still manage offers from the dashboard. */
export const JOBS_PUBLIC = false

export type JobLanguage = 'es' | 'en'
export type JobModality = 'remote' | 'hybrid' | 'onsite'
export type JobSeniority = 'trainee' | 'junior' | 'semi_senior' | 'senior'

export interface JobOffer {
	id: number
	title: string
	company: string
	location: string
	modality: JobModality
	salary: string | null
	summary: string
	language: JobLanguage
	url: string
	source: string
	external_id: string | null
	score: number | null
	seniority: JobSeniority | null
	stack: string[]
	published_at: string
	created_at: string
}

export const MODALITY_LABEL: Record<JobModality, string> = { remote: 'Remoto', hybrid: 'Híbrido', onsite: 'Presencial' }
export const SENIORITY_LABEL: Record<JobSeniority, string> = {
	trainee: 'Trainee',
	junior: 'Junior',
	semi_senior: 'Semi Senior',
	senior: 'Senior',
}
export const isSeniority = (value: string | null): value is JobSeniority => Boolean(value && value in SENIORITY_LABEL)

export interface JobFilters {
	seniority?: JobSeniority
	/** Every technology must match (whole names, case-insensitive). */
	stack?: string[]
}

/** Attribution shown next to each offer; sources like Get on Board require their name and a link. */
const SOURCE_LABEL: Record<string, string> = {
	getonbrd: 'Get on Board',
	greenhouse: 'Greenhouse',
	lever: 'Lever',
	ashby: 'Ashby',
	himalayas: 'Himalayas',
	manual: 'Share IT',
}
export const sourceLabel = (source: string) => SOURCE_LABEL[source] ?? source

/** Newest first; `null` when the API fails, so the page can tell "no offers" from "unavailable". */
export async function fetchJobs(filters: JobFilters = {}): Promise<JobOffer[] | null> {
	// shortcut: one page of 100 (the API max); paginate if the board ever keeps more than 100 offers.
	const params = new URLSearchParams({ per_page: '100' })
	if (filters.seniority) params.set('seniority', filters.seniority)
	for (const tech of filters.stack ?? []) params.append('stack', tech)
	try {
		const res = await fetch(`${API_URL}/jobs?${params}`, { signal: AbortSignal.timeout(3000) })
		if (!res.ok) throw new Error(String(res.status))
		return ((await res.json()) as { items: JobOffer[] }).items
	} catch {
		return null
	}
}
