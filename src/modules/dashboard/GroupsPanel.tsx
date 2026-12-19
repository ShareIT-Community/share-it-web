import { useEffect, useState, type FormEvent } from 'react'
import GroupCard from './GroupCard'
import GroupModal from './GroupModal'
import ReorderList from './ReorderList'
import AdminsPanel from './AdminsPanel'
import ReferentsPanel from './ReferentsPanel'
import LoginPanel from './LoginPanel'
import Toaster, { notifyError, notifyOk } from './Toaster'
import DashboardShell, { DashboardHeading, DashboardState, DashboardToolbar, type DashboardLoadState, type DashboardSection } from './DashboardShell'
import { FiMove } from 'react-icons/fi'
import { normalizeSearch } from './search'
import EventsPanel from './EventsPanel'
import ResourcesPanel from './ResourcesPanel'
import JobsPanel from './JobsPanel'
import { API, useCrud } from './useCrud'
import type { Admin, EventItem, Group, GroupBody, JobOffer, Referent, Resource, Tag } from './types'

const KEY = 'panel_token'

export default function GroupsPanel() {
	const [token, setToken] = useState<string | null>(null)
	const [groups, setGroups] = useState<Group[]>([])
	const [referents, setReferents] = useState<Referent[]>([])
	const [admins, setAdmins] = useState<Admin[]>([])
	const [tab, setTab] = useState<DashboardSection>('groups')
	const [query, setQuery] = useState('')
	const [groupsState, setGroupsState] = useState<DashboardLoadState>('loading')
	const [referentsState, setReferentsState] = useState<DashboardLoadState>('loading')
	const [adminsState, setAdminsState] = useState<DashboardLoadState>('loading')
	const [eventsState, setEventsState] = useState<DashboardLoadState>('loading')
	const [reload, setReload] = useState(0)
	const [events, setEvents] = useState<EventItem[]>([])
	const [resources, setResources] = useState<Resource[]>([])
	const [tags, setTags] = useState<Tag[]>([])
	const [resourcesState, setResourcesState] = useState<DashboardLoadState>('loading')
	const [jobs, setJobs] = useState<JobOffer[]>([])
	const [jobsState, setJobsState] = useState<DashboardLoadState>('loading')
	/** Working order while reordering; null = not reordering. */
	const [draft, setDraft] = useState<Group[] | null>(null)
	const [saving, setSaving] = useState(false)
	const { editing, setEditing, submit, remove } = useCrud<Group, GroupBody>({
		resource: 'groups',
		token,
		setItems: setGroups,
		onUnauthorized: () => logout('Sesión vencida'),
		noun: 'Grupo',
	})

	const logout = (m = '') => {
		if (m) notifyError(m)
		sessionStorage.removeItem(KEY)
		setToken(null)
		setGroups([])
		setReferents([])
		setAdmins([])
		setQuery('')
		setTab('groups')
		setEvents([])
		setResources([])
		setTags([])
		setJobs([])
		setEditing(undefined)
		setDraft(null)
	}

	useEffect(() => {
		setToken(sessionStorage.getItem(KEY))
	}, [])

	useEffect(() => {
		if (!token) return
		let active = true
		setGroupsState('loading')
		setReferentsState('loading')
		setAdminsState('loading')
		setEventsState('loading')
		setResourcesState('loading')
		setJobsState('loading')
		fetch(`${API}/groups`)
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((data: Group[]) => {
				if (!active) return
				setGroups(data)
				setGroupsState('ready')
			})
			.catch(() => { if (active) { setGroupsState('error'); notifyError('No se pudieron cargar los grupos') } })
		fetch(`${API}/referents`)
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((data: Referent[]) => {
				if (!active) return
				setReferents(data)
				setReferentsState('ready')
			})
			.catch(() => { if (active) { setReferentsState('error'); notifyError('No se pudieron cargar los referentes') } })
		fetch(`${API}/admins`)
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((data: Admin[]) => {
				if (!active) return
				setAdmins(data)
				setAdminsState('ready')
			})
			.catch(() => { if (active) { setAdminsState('error'); notifyError('No se pudieron cargar los admins') } })
		fetch(`${API}/events`)
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((data: EventItem[]) => {
				if (!active) return
				setEvents(data)
				setEventsState('ready')
			})
			.catch(() => { if (active) { setEventsState('error'); notifyError('No se pudieron cargar los eventos') } })
		// shortcut: one page of 100 (the API max); paginate when the community passes 100 resources.
		Promise.all([
			fetch(`${API}/resources?per_page=100`).then((r) => (r.ok ? r.json() : Promise.reject())),
			fetch(`${API}/tags`).then((r) => (r.ok ? r.json() : Promise.reject())),
		])
			.then(([page, tagList]: [{ items: Resource[] }, Tag[]]) => {
				if (!active) return
				setResources(page.items)
				setTags(tagList)
				setResourcesState('ready')
			})
			.catch(() => { if (active) { setResourcesState('error'); notifyError('No se pudieron cargar los recursos') } })
		// shortcut: one page of 100 (the API max); paginate when the board passes 100 offers.
		fetch(`${API}/jobs?per_page=100`)
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((page: { items: JobOffer[] }) => {
				if (!active) return
				setJobs(page.items)
				setJobsState('ready')
			})
			.catch(() => { if (active) { setJobsState('error'); notifyError('No se pudieron cargar las ofertas') } })
		return () => { active = false }
	}, [token, reload])

	// Warn before a reload or tab close would drop an unsaved order.
	useEffect(() => {
		if (!draft) return
		const saved = [...groups].sort((a, b) => a.order - b.order)
		if (!draft.some((g, i) => g.id !== saved[i]?.id)) return
		const warn = (e: BeforeUnloadEvent) => e.preventDefault()
		window.addEventListener('beforeunload', warn)
		return () => window.removeEventListener('beforeunload', warn)
	}, [draft, groups])

	async function login(e: FormEvent<HTMLFormElement>) {
		e.preventDefault()
		const f = new FormData(e.currentTarget)
		try {
			// OAuth2 form: `username` carries the email
			const res = await fetch(`${API}/auth/token`, { method: 'POST', body: new URLSearchParams(f as never) })
			if (!res.ok) { notifyError('Credenciales inválidas'); return }
			const { access_token } = await res.json()
			sessionStorage.setItem(KEY, access_token)
			setToken(access_token)
		} catch {
			notifyError('No se pudo conectar')
		}
	}

	if (!token) return <><LoginPanel onSubmit={login} /><Toaster /></>

	const sortedGroups = [...groups].sort((a, b) => a.order - b.order)
	const search = normalizeSearch(query)
	const visibleGroups = sortedGroups.filter((g) => normalizeSearch(`${g.title} ${g.description}`).includes(search))
	const retry = () => setReload((value) => value + 1)
	const reordering = draft !== null
	const changed = reordering && draft.some((g, i) => g.id !== sortedGroups[i]?.id)

	async function saveOrder() {
		if (!draft) return
		setSaving(true)
		try {
			const res = await fetch(`${API}/groups/order`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
				body: JSON.stringify({ ids: draft.map((g) => g.id) }),
			})
			if (res.status === 401 || res.status === 403) return logout('Sesión vencida')
			if (res.status === 409) {
				notifyError('La lista de grupos cambió. Se recargó la lista.')
				setDraft(null)
				return retry()
			}
			if (!res.ok) return notifyError(`Error al guardar el orden (${res.status})`)
			setGroups(await res.json())
			setDraft(null)
			notifyOk('Orden guardado')
		} catch {
			notifyError('No se pudo conectar')
		} finally {
			setSaving(false)
		}
	}

	return (
		<DashboardShell section={tab} onSectionChange={(section) => { setTab(section); setQuery('') }} onLogout={() => logout()} groupCount={groupsState === 'ready' ? groups.length : undefined} referentCount={referentsState === 'ready' ? referents.length : undefined} adminCount={adminsState === 'ready' ? admins.length : undefined} eventCount={eventsState === 'ready' ? events.length : undefined} resourceCount={resourcesState === 'ready' ? resources.length : undefined} jobCount={jobsState === 'ready' ? jobs.length : undefined}>
			{tab === 'jobs' ? (
				<JobsPanel token={token} jobs={jobs} setJobs={setJobs} onUnauthorized={() => logout('Sesión vencida')} loadState={jobsState} onRetry={retry} />
			) : tab === 'resources' ? (
				<ResourcesPanel token={token} resources={resources} setResources={setResources} tags={tags} onUnauthorized={() => logout('Sesión vencida')} loadState={resourcesState} onRetry={retry} />
			) : tab === 'events' ? (
				<EventsPanel token={token} events={events} setEvents={setEvents} onUnauthorized={() => logout('Sesión vencida')} loadState={eventsState} onRetry={retry} />
			) : tab === 'admins' ? (
				<AdminsPanel token={token} admins={admins} setAdmins={setAdmins} onUnauthorized={() => logout('Sesión vencida')} loadState={adminsState} onRetry={retry} />
			) : tab === 'referents' ? (
				<ReferentsPanel token={token} referents={referents} setReferents={setReferents} onUnauthorized={() => logout('Sesión vencida')} loadState={referentsState} onRetry={retry} />
			) : (
				<>
					<DashboardHeading title='Grupos' description='Administra los espacios de la comunidad.' action='Agregar grupo' onAdd={() => setEditing(null)} addDisabled={reordering} extra={groupsState === 'ready' && groups.length > 1 && !reordering ? <button className='dashboard-button' type='button' onClick={() => setDraft(sortedGroups)}><FiMove aria-hidden='true' />Reordenar</button> : undefined} />
					{reordering ? (
						<div className='dashboard-reorder-bar'>
							<p>Arrastra los grupos desde el ícono o usa las flechas para cambiar su orden.</p>
							<div>
								<button className='dashboard-button' type='button' onClick={() => setDraft(null)} disabled={saving}>Cancelar</button>
								<button className='dashboard-button dashboard-button--primary' type='button' onClick={saveOrder} disabled={saving || !changed}>{saving ? 'Guardando…' : 'Guardar'}</button>
							</div>
						</div>
					) : <DashboardToolbar query={query} onQueryChange={setQuery} placeholder='Buscar grupos…' resultLabel={groupsState === 'ready' ? `${search ? `${visibleGroups.length} de ` : ''}${groups.length} ${groups.length === 1 ? 'grupo' : 'grupos'}` : ''} />}
					{groupsState === 'loading' ? <DashboardState title='Cargando grupos…' loading />
						: groupsState === 'error' ? <DashboardState title='No se pudieron cargar los grupos' description='Comprueba la conexión e inténtalo de nuevo.' onRetry={retry} />
						: groups.length === 0 ? <DashboardState title='Aún no hay grupos' description='Agrega el primer grupo de la comunidad para comenzar.' />
						: reordering ? <ReorderList items={draft.map((g) => ({ ...g, label: g.title }))} onChange={setDraft} />
						: visibleGroups.length === 0 ? <DashboardState title='No se encontraron grupos' description='Prueba con otro nombre o una palabra de la descripción.' />
						: <div className='dashboard-grid'>{visibleGroups.map((g) => <GroupCard key={g.id} g={g} onEdit={() => setEditing(g)} />)}</div>
					}
				</>
			)}
			{editing !== undefined && (
				<GroupModal
					key={editing?.id ?? 'new'}
					group={editing}
					referents={referents}
					onSubmit={submit}
					onDelete={remove}
					onClose={() => setEditing(undefined)}
				/>
			)}
			<Toaster />
		</DashboardShell>
	)
}
