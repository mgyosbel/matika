import type { UnitStatus } from './status';

export const STATUS_ICON: Record<UnitStatus, string> = {
	'coming-soon': '',
	locked: '🔒',
	available: '',
	'in-progress': '✏️',
	completed: '⭐',
	mastered: '🏅',
	'needs-review': '🔁'
};

export const STATUS_LABEL: Record<UnitStatus, string> = {
	'coming-soon': 'próximamente',
	locked: 'bloqueada',
	available: 'disponible',
	'in-progress': 'empezada',
	completed: 'completada',
	mastered: 'dominada',
	'needs-review': 'para repasar'
};
