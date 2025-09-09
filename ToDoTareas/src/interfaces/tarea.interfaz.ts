export enum Estado {
	sinIniciar = 'sinIniciar',
	enProceso = 'enProceso',
	bloqueada = 'bloqueada',
	completada = 'completada',
	cancelada = 'cancelada'
}

export interface Tarea {
	id: number;
	completada: boolean;
	fechaCreacion: Date;
	fechaModificacion?: Date | null;
	fechaFinaliza?: Date | null;
	descripcion: string;
	estado: Estado;
}