using TareasApi.Models;

namespace TareasApi.Services;

public interface ITareasService
{
    Task<List<Tarea>> GetTareasAsync();
    Task<List<EstadoEntidad>> GetEstadosAsync();
    Task<Tarea?> GetTareaByIdAsync(int id);
    Task<Tarea> CreateTareaAsync(TareaCrear dto);
    Task<Tarea?> UpdateTareaAsync(int id, TareaActualizar dto);
    Task<bool> DeleteTareaAsync(int id);
}