
import { 
  ChangeDetectionStrategy, 
  Component, 
  computed, 
  effect, 
  input, 
  output, 
  signal, 
  DestroyRef,
  inject
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { Tarea, Estado } from '../../../interfaces/tarea.interfaz';

/**
 * Interface que define la estructura del formulario de edición de tareas
 */
interface FormularioEdicion {
  readonly descripcion: string;
  readonly estado: Estado;
  readonly completada: boolean;
  readonly fechaFinaliza: Date | null;
}

/**
 * Interface que define las opciones de estado para el select
 */
interface OpcionEstado {
  readonly valor: number;
  readonly etiqueta: string;
  readonly estado: Estado;
}

/**
 * Configuración de mapeo entre estados y IDs para mantener consistencia con el backend
 */
const ESTADO_CONFIG = {
  MAPEO_ESTADO_A_ID: new Map<Estado, number>([
    [Estado.sinIniciar, 1],
    [Estado.enProceso, 2], 
    [Estado.bloqueada, 3],
    [Estado.completada, 4],
    [Estado.cancelada, 5]
  ]),
  
  MAPEO_ID_A_ESTADO: new Map<number, Estado>([
    [1, Estado.sinIniciar],
    [2, Estado.enProceso],
    [3, Estado.bloqueada], 
    [4, Estado.completada],
    [5, Estado.cancelada]
  ]),

  OPCIONES_ESTADO: [
    { valor: 1, etiqueta: 'Sin Iniciar', estado: Estado.sinIniciar },
    { valor: 2, etiqueta: 'En Proceso', estado: Estado.enProceso },
    { valor: 3, etiqueta: 'Bloqueada', estado: Estado.bloqueada },
    { valor: 4, etiqueta: 'Completada', estado: Estado.completada },
    { valor: 5, etiqueta: 'Cancelada', estado: Estado.cancelada }
  ] as const satisfies readonly OpcionEstado[]
} as const;

/**
 * Componente para gestión integral de tareas individuales
 * 
 * Responsabilidades:
 * - Renderizado optimizado de tareas con estado visual
 * - Edición inline con validación en tiempo real
 * - Gestión de estados con mapeo consistente al backend
 * - Aplicación de reglas de negocio automáticas
 * 
 * @example
 * ```html
 * <app-gestion-tarea 
 *   [tarea]="tarea"
 *   (tareaModificada)="onTareaModificada($event)"
 *   (tareaEliminada)="onTareaEliminada($event)">
 * </app-gestion-tarea>
 * ```
 */
@Component({
  selector: 'app-gestion-tarea',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './gestion-tarea.html',
  styleUrl: './gestion-tarea.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'gestion-tarea-container',
    '[attr.data-editing]': 'editando()',
    '[attr.data-estado]': 'tarea()?.estado'
  }
})
export class GestionTarea {
  // === Dependencias ===
  private readonly destroyRef = inject(DestroyRef);

  // === Configuración estática ===
  protected readonly EstadoEnum = Estado;
  protected readonly opcionesEstado = ESTADO_CONFIG.OPCIONES_ESTADO;

  // === Inputs & Outputs ===
  readonly tarea = input.required<Tarea>({
    alias: 'tarea'
  });
  
  readonly tareaModificada = output<Tarea>({
    alias: 'tareaModificada'
  });
  
  readonly tareaEliminada = output<number>({
    alias: 'tareaEliminada'  
  });

  // === Estado del componente ===
  readonly editando = signal<boolean>(false);
  
  private readonly formularioEdicion = signal<FormularioEdicion>({
    descripcion: '',
    estado: Estado.sinIniciar,
    completada: false,
    fechaFinaliza: null
  });

  // === Computed properties para UI ===
  readonly formulario = computed(() => this.formularioEdicion());
  
  readonly estadoIdSeleccionado = computed(() => {
    const estado = this.editando() 
      ? this.formulario().estado 
      : this.tarea()?.estado ?? Estado.sinIniciar;
    
    return this.convertirEstadoAId(estado);
  });

  readonly puedeGuardar = computed(() => {
    const form = this.formulario();
    return this.editando() && 
           form.descripcion.trim().length > 0 && 
           form.descripcion.trim().length <= 500;
  });

  readonly puedeEliminar = computed(() => {
    const tarea = this.tarea();
    return tarea?.id != null && tarea.id > 0;
  });

  readonly mostrarFechaFinalizada = computed(() => {
    const tarea = this.tarea();
    return tarea?.completada === true && tarea.fechaFinaliza != null;
  });

  readonly etiquetaBotonEdicion = computed(() => 
    this.editando() ? 'Cancelar edición' : 'Editar tarea'
  );

  readonly clasesCss = computed(() => ({
    'tarea--completada': this.tarea()?.estado === Estado.completada,
    'tarea--bloqueada': this.tarea()?.estado === Estado.bloqueada,
    'tarea--cancelada': this.tarea()?.estado === Estado.cancelada,
    'is-editing': this.editando()
  }));

  // === Lifecycle hooks ===
  constructor() {
    this.inicializarEfectos();
  }

  // === API pública ===
  
  /**
   * Alterna entre modo edición y visualización
   */
  toggleEdicion(): void {
    if (this.editando()) {
      this.cancelarEdicion();
    } else {
      this.iniciarEdicion();
    }
  }

  /**
   * Actualiza la descripción durante la edición
   */
  onDescripcionChange(descripcion: string): void {
    if (!this.editando()) return;
    this.actualizarCampoFormulario({ descripcion });
  }

  /**
   * Actualiza el estado durante la edición
   */
  onEstadoChange(estadoId: string): void {
    if (!this.editando()) return;
    
    const estadoNumerico = Number(estadoId);
    const estado = this.convertirIdAEstado(estadoNumerico);
    
    this.actualizarCampoFormulario({ estado });
  }

  /**
   * Actualiza el estado de completada durante la edición
   */
  onCompletadaChange(completada: boolean): void {
    if (!this.editando()) return;
    
    const fechaFinaliza = completada 
      ? (this.formulario().fechaFinaliza ?? new Date()) 
      : null;
    
    this.actualizarCampoFormulario({ completada, fechaFinaliza });
  }

  /**
   * Guarda los cambios realizados en el formulario
   */
  guardarCambios(): void {
    if (!this.puedeGuardar()) return;

    const tareaOriginal = this.tarea();
    const formulario = this.formulario();
    
    const tareaActualizada = this.construirTareaActualizada(tareaOriginal, formulario);
    
    this.tareaModificada.emit(tareaActualizada);
    this.finalizarEdicion();
  }

  /**
   * Elimina la tarea actual
   */
  eliminarTarea(): void {
    const tarea = this.tarea();
    if (!this.puedeEliminar() || !tarea?.id) return;
    
    this.tareaEliminada.emit(tarea.id);
  }

  // === Métodos de utilidad para el template ===
  
  /**
   * Convierte un estado a su ID correspondiente para el backend
   */
  convertirEstadoAId(estado: Estado): number {
    return ESTADO_CONFIG.MAPEO_ESTADO_A_ID.get(estado) ?? 1;
  }

  /**
   * Convierte un ID a su estado correspondiente
   */
  convertirIdAEstado(id: number): Estado {
    return ESTADO_CONFIG.MAPEO_ID_A_ESTADO.get(id) ?? Estado.sinIniciar;
  }

  // === Métodos privados ===
  
  /**
   * Inicializa los efectos reactivos del componente
   */
  private inicializarEfectos(): void {
    // Sincronización automática del formulario con la tarea cuando no está editando
    effect(() => {
      if (!this.editando()) {
        const tareaActual = this.tarea();
        if (tareaActual) {
          this.sincronizarFormularioConTarea(tareaActual);
        }
      }
    }, { allowSignalWrites: true });
  }

  /**
   * Inicia el modo edición
   */
  private iniciarEdicion(): void {
    const tarea = this.tarea();
    if (!tarea) return;

    this.sincronizarFormularioConTarea(tarea);
    this.editando.set(true);
  }

  /**
   * Cancela la edición y revierte cambios
   */
  private cancelarEdicion(): void {
    this.editando.set(false);
    // El effect se encarga de restaurar el formulario
  }

  /**
   * Finaliza la edición exitosamente
   */
  private finalizarEdicion(): void {
    this.editando.set(false);
  }

  /**
   * Sincroniza el formulario con los datos de la tarea
   */
  private sincronizarFormularioConTarea(tarea: Tarea): void {
    this.formularioEdicion.set({
      descripcion: tarea.descripcion,
      estado: tarea.estado,
      completada: tarea.completada,
      fechaFinaliza: tarea.fechaFinaliza ?? null
    });
  }

  /**
   * Actualiza campos específicos del formulario
   */
  private actualizarCampoFormulario(cambios: Partial<FormularioEdicion>): void {
    this.formularioEdicion.update(formulario => ({
      ...formulario,
      ...cambios
    }));
  }

  /**
   * Construye una tarea actualizada con las reglas de negocio aplicadas
   */
  private construirTareaActualizada(tareaOriginal: Tarea, formulario: FormularioEdicion): Tarea {
    const ahora = new Date();
    
    let tareaActualizada: Tarea = {
      ...tareaOriginal,
      descripcion: formulario.descripcion.trim(),
      estado: formulario.estado,
      completada: formulario.completada,
      fechaFinaliza: this.calcularFechaFinalizacion(formulario),
      fechaModificacion: ahora
    };

    // Aplicar reglas de negocio automáticas
    return this.aplicarReglasNegocio(tareaActualizada);
  }

  /**
   * Calcula la fecha de finalización según el estado de completada
   */
  private calcularFechaFinalizacion(formulario: FormularioEdicion): Date | null {
    if (!formulario.completada) return null;
    return formulario.fechaFinaliza ?? new Date();
  }

  /**
   * Aplica reglas de negocio automáticas para mantener consistencia
   */
  private aplicarReglasNegocio(tarea: Tarea): Tarea {
    // Regla: Si el estado es completada, debe estar marcada como completada
    if (tarea.estado === Estado.completada) {
      return {
        ...tarea,
        completada: true,
        fechaFinaliza: tarea.fechaFinaliza ?? new Date()
      };
    }

    // Regla: Si no está completada, no debe tener fecha de finalización
    if (!tarea.completada) {
      return {
        ...tarea,
        fechaFinaliza: null
      };
    }

    return tarea;
  }
}
