import { API_URL } from 'src/modules/community/services/groups.service'

export type JobLanguage = 'es' | 'en'
export type JobModality = 'remote' | 'hybrid' | 'onsite'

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
	published_at: string
	created_at: string
}

export const MODALITY_LABEL: Record<JobModality, string> = { remote: 'Remoto', hybrid: 'Híbrido', onsite: 'Presencial' }

/** Attribution shown next to each offer; sources like Get on Board require their name and a link. */
const SOURCE_LABEL: Record<string, string> = {
	getonbrd: 'Get on Board',
	greenhouse: 'Greenhouse',
	lever: 'Lever',
	ashby: 'Ashby',
	manual: 'Share IT',
}
export const sourceLabel = (source: string) => SOURCE_LABEL[source] ?? source

/** Newest first; `null` when the API fails, so the page can tell "no offers" from "unavailable". */
export async function fetchJobs(): Promise<JobOffer[] | null> {
	try {
		// shortcut: one page of 100 (the API max); paginate if the board ever keeps more than 100 offers.
		const res = await fetch(`${API_URL}/jobs?per_page=100`, { signal: AbortSignal.timeout(3000) })
		if (!res.ok) throw new Error(String(res.status))
		return ((await res.json()) as { items: JobOffer[] }).items
	} catch {
		return null
	}
}
