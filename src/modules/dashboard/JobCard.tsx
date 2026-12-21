import { FiBriefcase } from 'react-icons/fi'
import DashboardCard from './DashboardCard'
import { MODALITY_LABEL, sourceLabel } from 'src/modules/jobs/services/jobs.service'
import type { JobOffer } from './types'

export default function JobCard({ j, onEdit }: { j: JobOffer; onEdit: () => void }) {
	return (
		<DashboardCard
			title={j.title}
			subtitle={j.company}
			description={j.summary}
			fallback={<FiBriefcase aria-hidden='true' />}
			meta={[j.language === 'es' ? 'Español' : 'Inglés', MODALITY_LABEL[j.modality], `Fuente: ${sourceLabel(j.source)}`]}
			editLabel={`Editar oferta ${j.title}`}
			onEdit={onEdit}
		/>
	)
}
