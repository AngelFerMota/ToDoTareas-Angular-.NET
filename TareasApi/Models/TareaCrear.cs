namespace TareasApi.Models;

public record TareaCrear(
    string Descripcion,
    bool Completada = false,
    int EstadoId = 1,
    DateTime? FechaFinaliza = null
);