# API de Tareas - Documentación Técnica
## Especificaciones Técnicas
- Framework: .NET 8
- Arquitectura: REST API
- Patrón: REPR (Request-Endpoint-Response)
- Base de datos: MariaDB
- Lenguaje: C# 12.0

## Estructura del Proyecto

```
TareasApi/
├── Data/
│   └── TareasDb.cs              # Contexto de Entity Framework
├── Models/
│   ├── Estado.cs                # Modelo de Estado
│   ├── Tarea.cs                 # Modelo de Tarea
│   ├── TareaCrear.cs           # DTO para crear tareas
│   └── TareaActualizar.cs      # DTO para actualizar tareas
├── Services/
│   ├── ITareasService.cs       # Interfaz del servicio
│   └── TareasService.cs        # Implementación del servicio
├── Endpoints/
│   └── TareasEndpoints.cs      # Definición de endpoints
└── Extensions/
    └── ServiceCollectionExtensions.cs  # Configuración de servicios
```

## Endpoints API

### Obtener Tareas
```http
GET /api/tareas
Response: 200 OK
[
  {
    "id": 1,
    "descripcion": "Ejemplo tarea",
    "completada": false,
    "estadoId": 1,
    "estado": {
      "id": 1,
      "nombre": "Pendiente"
    },
    "fechaCreacion": "2024-01-20T10:00:00Z",
    "fechaModificacion": null,
    "fechaFinaliza": null
  }
]
```

### Obtener Estados
```http
GET /api/estados
Response: 200 OK
[
  {
    "id": 1,
    "nombre": "Pendiente"
  }
]
```

### Obtener Tarea por ID
```http
GET /api/tareas/{id}
Response: 200 OK o 404 Not Found
```

### Crear Tarea
```http
POST /api/tareas
Content-Type: application/json

{
  "descripcion": "Nueva tarea",
  "completada": false,
  "estadoId": 1,
  "fechaFinaliza": null
}

Response: 201 Created
Location: /api/tareas/{id}
```

### Actualizar Tarea
```http
PUT /api/tareas/{id}
Content-Type: application/json

{
  "descripcion": "Tarea actualizada",
  "completada": true,
  "estadoId": 4,
  "fechaFinaliza": "2024-01-20T14:00:00Z"
}

Response: 200 OK o 404 Not Found
```

### Eliminar Tarea
```http
DELETE /api/tareas/{id}
Response: 204 No Content o 404 Not Found
```

## Modelos de Datos

### Tarea
```typescript
interface Tarea {
  id: number;              // Auto-generado
  descripcion: string;     // Requerido
  completada: boolean;     // Default: false
  estadoId: number;        // FK a Estados
  estado: Estado;          // Navegación
  fechaCreacion: string;   // Auto-generado (UTC)
  fechaModificacion?: string; // Nullable (UTC)
  fechaFinaliza?: string;    // Nullable (UTC)
}
```

### Estado
```typescript
interface Estado {
  id: number;
  nombre: string;
}
```

### DTOs

#### TareaCrear
```typescript
interface TareaCrear {
  descripcion: string;
  completada: boolean;
  estadoId: number;
  fechaFinaliza?: string;
}
```

#### TareaActualizar
```typescript
interface TareaActualizar {
  descripcion: string;
  completada: boolean;
  estadoId: number;
  fechaFinaliza?: string;
}
```

## Manejo de Errores

- `200 OK`: Operación exitosa
- `201 Created`: Recurso creado exitosamente
- `204 No Content`: Operación exitosa sin contenido
- `404 Not Found`: Recurso no encontrado
- `500 Internal Server Error`: Error del servidor

## Ejemplos de Uso

### cURL

```bash
# Obtener todas las tareas
curl -X GET http://localhost:5000/api/tareas

# Crear nueva tarea
curl -X POST http://localhost:5000/api/tareas \
  -H "Content-Type: application/json" \
  -d '{"descripcion":"Nueva tarea","completada":false,"estadoId":1}'

# Actualizar tarea
curl -X PUT http://localhost:5000/api/tareas/1 \
  -H "Content-Type: application/json" \
  -d '{"descripcion":"Tarea actualizada","completada":true,"estadoId":4}'
```

### Fetch API (JavaScript)

```javascript
// Obtener tareas
const getTareas = async () => {
  const response = await fetch('/api/tareas');
  const tareas = await response.json();
  return tareas;
};

// Crear tarea
const createTarea = async (tarea) => {
  const response = await fetch('/api/tareas', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(tarea),
  });
  return await response.json();
};
```

## Consideraciones para Frontend

1. **Performance**
   - Las respuestas incluyen datos relacionados para minimizar requests
   - Usar los estados en caché cuando sea posible

2. **Fechas**
   - Todas las fechas están en formato ISO 8601: `YYYY-MM-DDTHH:mm:ssZ`
   - Ejemplo: `2025-09-04T14:30:45Z`
   - Considerar zona horaria del usuario para display


3. **Estados**
   - Mantener una lista de estados en memoria
   - ID 4 está reservado para "Completada"

## 🚦 Estado de Desarrollo

- Versión: 1.0
- Entorno: Desarrollo
- Base URL: `http://localhost:7165`