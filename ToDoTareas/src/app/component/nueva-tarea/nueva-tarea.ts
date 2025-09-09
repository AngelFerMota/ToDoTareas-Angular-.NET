
import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Tarea, Estado } from '../../../interfaces/tarea.interfaz';

interface FormularioNuevaTarea {
  descripcion: string;
}

@Component({
  selector: 'app-nueva-tarea',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nueva-tarea.html',
  styleUrl: './nueva-tarea.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NuevaTarea {
  // === Outputs ===
  readonly tareaCreada = output<Tarea>();

  // === Estado del componente ===
  private readonly formulario = signal<FormularioNuevaTarea>({
    descripcion: ''
  });

  // === Computed properties ===
  readonly descripcion = computed(() => this.formulario().descripcion);
  readonly puedeCrear = computed(() => this.descripcion().trim().length > 0);
  readonly caracteresRestantes = computed(() => {
    const maxLength = 500;
    const actual = this.descripcion().length;
    return maxLength - actual;
  });

  // === Métodos públicos ===
  actualizarDescripcion(descripcion: string): void {
    this.formulario.update(form => ({
      ...form,
      descripcion
    }));
  }

  crearTarea(): void {
    if (!this.puedeCrear()) return;

    const descripcionLimpia = this.descripcion().trim();
    const nuevaTarea = this.construirNuevaTarea(descripcionLimpia);
    
    this.tareaCreada.emit(nuevaTarea);
    this.resetFormulario();
  }

  manejarEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.crearTarea();
    }
  }

  // === Métodos privados ===
  private construirNuevaTarea(descripcion: string): Tarea {
    return {
      id: 0, // El backend asignará el ID real
      descripcion,
      completada: false,
      fechaCreacion: new Date(),
      fechaModificacion: undefined,
      fechaFinaliza: null,
      estado: Estado.sinIniciar,
    };
  }

  private resetFormulario(): void {
    this.formulario.set({
      descripcion: ''
    });
  }
}

