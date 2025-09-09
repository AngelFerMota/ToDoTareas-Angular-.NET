# Documentación Base de Datos TareasDB

## Descripción General
Base de datos MariaDB diseñada para gestionar tareas y sus estados, implementada con Entity Framework Core en .NET 8.

## Estructura de Base de Datos

### Tabla: Estados
Almacena los diferentes estados posibles para las tareas.

#### Columnas
| Nombre | Tipo | Descripción |
|--------|------|-------------|
| Id | int | Clave primaria, autoincremental |
| Nombre | nvarchar(50) | Nombre del estado |

#### Datos Predefinidos
| Id | Nombre |
|----|--------|
| 1 | Pendiente |
| 2 | En Progreso |
| 3 | En Revisión |
| 4 | Completada |

### Tabla: Tareas
Almacena la información principal de las tareas.

#### Columnas
| Nombre | Tipo | Descripción |
|--------|------|-------------|
| Id | int | Clave primaria, autoincremental |
| Descripcion | nvarchar(200) | Descripción de la tarea |
| Completada | bit | Indica si la tarea está completada |
| EstadoId | int | Clave foránea a Estados |
| FechaCreacion | datetime2 | Fecha de creación (UTC) |
| FechaModificacion | datetime2 | Fecha de última modificación (UTC), nullable |
| FechaFinaliza | datetime2 | Fecha de finalización (UTC), nullable |

#### Relaciones
- FK_Tareas_Estados: EstadoId → Estados(Id)

## Reglas de Integridad

### Estados
1. Id es autogenerado y único
2. Nombre es requerido y único
3. No se permite eliminar estados que tengan tareas asociadas

### Tareas
1. Id es autogenerado y único
2. Descripción es requerida
3. EstadoId debe existir en la tabla Estados
4. FechaCreacion se establece automáticamente al crear
5. FechaModificacion se actualiza automáticamente al modificar
6. FechaFinaliza es obligatoria si Completada es true

## Índices
1. PK_Estados en Estados(Id)
2. PK_Tareas en Tareas(Id)
3. IX_Tareas_EstadoId en Tareas(EstadoId)
4. IX_Tareas_FechaCreacion en Tareas(FechaCreacion DESC)

## Configuración Entity Framework

### Contexto
```csharp
public class TareasDb : DbContext
{
    public DbSet<Tarea> Tareas { get; set; }
    public DbSet<EstadoEntidad> Estados { get; set; }
}
```

### Configuración de Modelos
```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    modelBuilder.Entity<EstadoEntidad>()
        .HasMany(e => e.Tareas)
        .WithOne(t => t.Estado)
        .HasForeignKey(t => t.EstadoId);

    modelBuilder.Entity<Tarea>()
        .Property(t => t.Descripcion)
        .IsRequired();
}
```

## Gestión de Datos

### Seed Data
Los estados básicos se crean automáticamente:
1. Pendiente
2. En Progreso
3. En Revisión
4. Completada

### Mantenimiento
1. Backup recomendado: Diario
2. Retención de datos: Sin límite definido
3. Archivado: No implementado

## Consideraciones de Rendimiento

1. Consultas Optimizadas
   - Uso de AsNoTracking() para consultas de solo lectura
   - Índice en FechaCreacion para ordenamiento eficiente

2. Prácticas Recomendadas
   - Usar transacciones para operaciones múltiples
   - Implementar paginación en consultas grandes
   - Mantener índices actualizados

## Migraciones

### Comandos Principales
```bash
# Crear nueva migración
dotnet ef migrations add NombreMigracion

# Actualizar base de datos
dotnet ef database update

# Revertir última migración
dotnet ef database update NombreMigracionAnterior
```

## Seguridad

1. Autenticación
   - Integrada con SQL Server
   - Usuario específico para la aplicación

2. Permisos
   - SELECT, INSERT, UPDATE, DELETE en Tareas
   - SELECT en Estados

## Monitoreo

1. Métricas Importantes
   - Tiempo de respuesta de consultas
   - Uso de índices
   - Bloqueos y deadlocks

2. Logs
   - Errores de base de datos
   - Cambios en estructura
   - Operaciones de mantenimiento