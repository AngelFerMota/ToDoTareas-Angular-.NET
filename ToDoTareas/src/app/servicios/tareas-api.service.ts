import { Injectable, signal, computed, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Tarea, Estado } from '../../interfaces/tarea.interfaz';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TareasApiService {
  private baseUrl = 'https://localhost:7165/api/tareas';

  private _tareas: WritableSignal<Tarea[]> = signal([]);
  private _cargando = signal(false);
  private _error = signal<string | null>(null);

  tareas = computed(() => this._tareas());
  cargando = computed(() => this._cargando());
  error = computed(() => this._error());

  constructor(private http: HttpClient) {}

  async cargar() {
    this._cargando.set(true);
    this._error.set(null);
    try {
      const datos = await firstValueFrom(this.http.get<Tarea[]>(this.baseUrl));
    this._tareas.set(datos.map(t => this.parseTarea(t)));
    } catch (e) {
      this._error.set('Error al cargar tareas');
    } finally {
      this._cargando.set(false);
    }
  }

  async crear(t: Omit<Tarea, 'id' | 'fechaCreacion' | 'fechaModificacion'>) {
    const dto = {
      descripcion: t.descripcion,
      estadoId: this.estadoToNumber(t.estado),
      completada: t.completada,
      fechaFinaliza: t.fechaFinaliza ?? null
    } as const;
    try {
      const creada = await firstValueFrom(this.http.post<Tarea>(this.baseUrl, dto));
      this._tareas.update(arr => [this.parseTarea(creada), ...arr]);
    } catch {
      this._error.set('Error al crear tarea');
    }
  }

  async actualizar(t: Tarea) {
    const dto = {
      descripcion: t.descripcion,
      estadoId: this.estadoToNumber(t.estado),
      completada: t.completada,
      fechaFinaliza: t.fechaFinaliza ?? null
    };
    try {
      console.log('Enviando actualización:', dto);
      const actualizado = await firstValueFrom(this.http.put<any>(`${this.baseUrl}/${t.id}`, dto));
      console.log('Respuesta recibida:', actualizado);
      
      // Si el backend devuelve 200 con JSON, usar la respuesta; sino, usar la tarea original con cambios
      const normalizada = actualizado && typeof actualizado === 'object' 
        ? this.parseTarea(actualizado, t)
        : { ...t, ...dto, estado: this.estadoToEnum(dto.estadoId), fechaModificacion: new Date() };
      
      console.log('Tarea normalizada:', normalizada);
      this._tareas.update(arr => arr.map(x => (x.id === normalizada.id ? normalizada : x)));
    } catch (error) {
      console.error('Error al actualizar:', error);
      this._error.set('Error al actualizar tarea');
    }
  }

  async eliminar(id: number) {
    try {
      await firstValueFrom(this.http.delete(`${this.baseUrl}/${id}`));
      this._tareas.update(arr => arr.filter(x => x.id !== id));
    } catch {
      this._error.set('Error al eliminar tarea');
    }
  }

  private parseTarea(raw: any, fallback?: Tarea): Tarea {
    if (!raw && !fallback) throw new Error('Tarea inválida');
    const r = raw || {};
    
    const id = r.id ?? r.Id ?? fallback?.id;
    const descripcion = r.descripcion ?? r.Descripcion ?? fallback?.descripcion ?? '';
    
    // Buscar estadoId en todas las variantes posibles
    const estadoId = r.estadoId ?? r.EstadoId ?? r.estadoid ?? r.ESTADOID;
    const estadoString = r.estado ?? r.Estado ?? r.ESTADO;
    
    // Priorizar estadoId numérico sobre string
    const estadoBruto = estadoId !== undefined ? estadoId : estadoString ?? fallback?.estado ?? Estado.sinIniciar;
    
    const completada = r.completada ?? r.Completada ?? fallback?.completada ?? false;
    const fechaCreacionSrc = r.fechaCreacion ?? r.FechaCreacion ?? fallback?.fechaCreacion ?? new Date();
    const fechaFinalizaSrc = r.fechaFinaliza ?? r.FechaFinaliza ?? fallback?.fechaFinaliza ?? null;
    const fechaModificacionSrc = r.fechaModificacion ?? r.FechaModificacion ?? fallback?.fechaModificacion ?? null;

    console.log('Parsing tarea - estadoBruto:', estadoBruto, 'tipo:', typeof estadoBruto);
    const estadoFinal = this.estadoToEnumFlexible(estadoBruto);
    console.log('Estado final convertido:', estadoFinal);

    return {
      id,
      descripcion,
      estado: estadoFinal,
      completada: !!completada,
      fechaCreacion: new Date(fechaCreacionSrc),
      fechaFinaliza: fechaFinalizaSrc ? new Date(fechaFinalizaSrc) : null,
      fechaModificacion: fechaModificacionSrc ? new Date(fechaModificacionSrc) : undefined
    } as Tarea;
  }

  // Método de reconstrucción eliminado: ya no necesario con respuesta 200.

  // Mapeo número <-> enum (debe coincidir con el backend)
  private estadosOrden: Estado[] = [
    Estado.sinIniciar,   // ID 1
    Estado.enProceso,    // ID 2
    Estado.bloqueada,    // ID 3
    Estado.completada,   // ID 4
    Estado.cancelada     // ID 5
  ];

  private estadoToEnum(valor: number | string): Estado {
    return this.estadoToEnumFlexible(valor);
  }

  private estadoToEnumFlexible(valor: any): Estado {
    console.log('estadoToEnumFlexible - entrada:', valor, 'tipo:', typeof valor);
    
    if (valor == null) return Estado.sinIniciar;
    
    // Si es string y es un estado válido
    if (typeof valor === 'string') {
      if (Object.values(Estado).includes(valor as Estado)) return valor as Estado;
      const num = Number(valor);
      if (!Number.isNaN(num)) {
        console.log('Convirtiendo string a número:', num);
        return this.numeroAEstado(num);
      }
      return Estado.sinIniciar;
    }
    
    // Si es número
    if (typeof valor === 'number') {
      console.log('Es número, convirtiendo:', valor);
      return this.numeroAEstado(valor);
    }
    
    console.log('Valor no reconocido, usando sinIniciar');
    return Estado.sinIniciar;
  }

  private numeroAEstado(num: number): Estado {
    // Backend usa FK 1-based: 1..n => restamos 1 para índice
    const idx = num - 1;
    const resultado = this.estadosOrden[idx] ?? Estado.sinIniciar;
    console.log('numeroAEstado - num:', num, 'idx:', idx, 'resultado:', resultado);
    return resultado;
  }

  private estadoToNumber(estado: Estado): number {
  const idx = this.estadosOrden.indexOf(estado);
  // Devolvemos 1-based para cumplir FK (1=sinIniciar,2=enProceso,...)
  return idx === -1 ? 1 : idx + 1;
  }
}