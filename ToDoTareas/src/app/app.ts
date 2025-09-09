
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Tarea } from '../interfaces/tarea.interfaz';
import { NuevaTarea } from './component/nueva-tarea/nueva-tarea';
import { GestionTarea } from './component/gestion-tarea/gestion-tarea';
import { TareasApiService } from './servicios/tareas-api.service';

interface EstadoApp {
  procesandoAccion: boolean;
  ultimaAccion: string | null;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NuevaTarea, GestionTarea],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  // === Servicios ===
  private readonly api = inject(TareasApiService);

  // === Estado del componente ===
  readonly titulo = signal(' Gestor de Tareas');
  private readonly estadoApp = signal<EstadoApp>({
    procesandoAccion: false,
    ultimaAccion: null
  });

  // === Computed properties ===
  readonly tareasOrdenadas = computed(() => {
    const tareas = this.api.tareas();
    return [...tareas].sort((a, b) => 
      new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime()
    );
  });

  readonly estadisticas = computed(() => {
    const tareas = this.api.tareas();
    return {
      total: tareas.length,
      completadas: tareas.filter(t => t.completada).length,
      pendientes: tareas.filter(t => !t.completada).length,
      bloqueadas: tareas.filter(t => t.estado === 'bloqueada').length
    };
  });

  readonly cargando = computed(() => this.api.cargando());
  readonly error = computed(() => this.api.error());
  readonly procesandoAccion = computed(() => this.estadoApp().procesandoAccion);
  readonly ultimaAccion = computed(() => this.estadoApp().ultimaAccion);

  readonly hayTareas = computed(() => this.tareasOrdenadas().length > 0);
  readonly mensajeEstado = computed(() => {
    if (this.cargando()) return 'Cargando tareas...';
    if (this.error()) return `Error: ${this.error()}`;
    if (!this.hayTareas()) return 'No hay tareas aún. ¡Crea tu primera tarea!';
    return null;
  });

  constructor() {
    this.inicializarApp();
  }

  // === Métodos públicos ===
  async guardarTarea(tarea: Tarea): Promise<void> {
    await this.ejecutarAccion('Creando tarea', async () => {
      const { id, fechaCreacion, fechaModificacion, ...dto } = tarea;
      await this.api.crear(dto);
    });
  }

  async modificarTarea(tarea: Tarea): Promise<void> {
    console.log('App: modificarTarea llamado con:', tarea);
    await this.ejecutarAccion('Actualizando tarea', async () => {
      await this.api.actualizar(tarea);
    });
  }

  async eliminarTarea(id: number): Promise<void> {
    await this.ejecutarAccion('Eliminando tarea', async () => {
      await this.api.eliminar(id);
    });
  }

  async recargarTareas(): Promise<void> {
    await this.ejecutarAccion('Recargando tareas', async () => {
      await this.api.cargar();
    });
  }

  limpiarError(): void {
    // Implementar método para limpiar errores en el servicio si es necesario
    this.estadoApp.update(estado => ({
      ...estado,
      ultimaAccion: null
    }));
  }

  // === Métodos privados ===
  private async inicializarApp(): Promise<void> {
    try {
      await this.api.cargar();
    } catch (error) {
      console.error('Error al inicializar la aplicación:', error);
    }
  }

  private async ejecutarAccion(descripcion: string, accion: () => Promise<void>): Promise<void> {
    this.estadoApp.update(estado => ({
      ...estado,
      procesandoAccion: true,
      ultimaAccion: descripcion
    }));

    try {
      await accion();
      // Pequeño delay para mejor UX
      await this.delay(300);
    } catch (error) {
      console.error(`Error en ${descripcion}:`, error);
      throw error;
    } finally {
      this.estadoApp.update(estado => ({
        ...estado,
        procesandoAccion: false,
        ultimaAccion: null
      }));
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
