import { useState } from 'react'
import JobCard from './JobCard'
import JobModal from './JobModal'
import { DashboardHeading, DashboardState, DashboardToolbar, type DashboardLoadState } from './DashboardShell'
import { normalizeSearch } from './search'
import { useCrud } from './useCrud'
import type { JobOffer, JobOfferBody } from './types'

interface Props {
	token: string
	jobs: JobOffer[]
	setJobs: React.Dispatch<React.SetStateAction<JobOffer[]>>
	onUnauthorized: () => void
	loadState: DashboardLoadState
	onRetry: () => void
}

export default function JobsPanel({ token, jobs, setJobs, onUnauthorized, loadState, onRetry }: Props) {
	const { editing, setEditing, submit, remove } = useCrud<JobOffer, JobOfferBody>({
		resource: 'jobs',
		token,
		setItems: setJobs,
		onUnauthorized,
		noun: 'Oferta',
	})
	const [query, setQuery] = useState('')

	const search = normalizeSearch(query)
	const visible = jobs
		.filter((j) => normalizeSearch(`${j.title} ${j.company} ${j.location} ${j.summary}`).includes(search))
		.sort((a, b) => b.published_at.localeCompare(a.published_at))

	return (
		<>
			{/* Until the list loads, a save would be overwritten by the late snapshot. */}
			<DashboardHeading title='Empleos' description='Ofertas laborales que la web muestra a la comunidad. El pipeline semanal también publica acá.' action='Agregar oferta' onAdd={() => setEditing(null)} addDisabled={loadState !== 'ready'} />
			<DashboardToolbar query={query} onQueryChange={setQuery} placeholder='Buscar por puesto, empresa o ubicación…' resultLabel={loadState === 'ready' ? `${search ? `${visible.length} de ` : ''}${jobs.length} ${jobs.length === 1 ? 'oferta' : 'ofertas'}` : ''} />
			{loadState === 'loading' ? <DashboardState title='Cargando ofertas…' loading />
				: loadState === 'error' ? <DashboardState title='No se pudieron cargar las ofertas' description='Comprueba la conexión e inténtalo de nuevo.' onRetry={onRetry} />
				: jobs.length === 0 ? <DashboardState title='Aún no hay ofertas' description='Agrega la primera oferta para la comunidad.' />
				: visible.length === 0 ? <DashboardState title='No se encontraron ofertas' description='Prueba con otro puesto o empresa.' />
				: <div className='dashboard-grid'>{visible.map((j) => <JobCard key={j.id} j={j} onEdit={() => setEditing(j)} />)}</div>
			}
			{editing !== undefined && (
				<JobModal key={editing?.id ?? 'new'} job={editing} onSubmit={(body) => submit(body)} onDelete={remove} onClose={() => setEditing(undefined)} />
			)}
		</>
	)
}
