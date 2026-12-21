import Modal from './Modal'
import { Field, labelClass, selectClass, TextAreaField } from './fields'
import type { JobOffer, JobOfferBody } from './types'

interface Props {
	job: JobOffer | null // null = create
	onSubmit: (body: JobOfferBody) => Promise<string | undefined>
	onDelete: () => Promise<string | undefined>
	onClose: () => void
}

export default function JobModal({ job, onSubmit, onDelete, onClose }: Props) {
	return (
		<Modal
			title={job ? 'Editar oferta' : 'Agregar oferta'}
			itemName={job?.title}
			onClose={onClose}
			onDelete={job ? onDelete : undefined}
			onSubmit={(f) =>
				onSubmit({
					title: String(f.get('title')).trim(),
					company: String(f.get('company')).trim(),
					location: String(f.get('location')).trim(),
					modality: f.get('modality') as JobOfferBody['modality'],
					salary: String(f.get('salary') ?? '').trim() || null,
					summary: String(f.get('summary')).trim(),
					language: f.get('language') as JobOfferBody['language'],
					url: String(f.get('url')).trim(),
				})
			}
		>
			<Field label='Puesto' name='title' defaultValue={job?.title} maxLength={200} required />
			<Field label='Empresa' name='company' defaultValue={job?.company} maxLength={150} required />
			<div className='grid gap-4 sm:grid-cols-2'>
				<Field label='Ubicación' name='location' placeholder='Argentina, LatAm…' defaultValue={job?.location} maxLength={150} required />
				<label className={labelClass}>
					Modalidad
					<select className={selectClass} name='modality' defaultValue={job?.modality ?? 'remote'}>
						<option value='remote'>Remoto</option>
						<option value='hybrid'>Híbrido</option>
						<option value='onsite'>Presencial</option>
					</select>
				</label>
				<label className={labelClass}>
					Idioma de la oferta
					<select className={selectClass} name='language' defaultValue={job?.language ?? 'es'}>
						<option value='es'>Español</option>
						<option value='en'>Inglés</option>
					</select>
				</label>
				<Field label='Salario (opcional)' name='salary' placeholder='USD 2000-3000' defaultValue={job?.salary ?? ''} maxLength={100} />
			</div>
			<TextAreaField label='Resumen' name='summary' rows={4} defaultValue={job?.summary} required />
			<Field label='Enlace a la oferta (URL)' name='url' type='url' placeholder='https://…' defaultValue={job?.url} maxLength={500} required />
		</Modal>
	)
}
