namespace TareasApi.Models;

public record TareaActualizar(
    string Descripcion,
    bool Completada,
    int EstadoId,
    DateTime? FechaFinaliza = null
);