using Microsoft.EntityFrameworkCore;
using TareasApi.Data;
using TareasApi.Models;

namespace TareasApi.Services;

public class TareasService : ITareasService
{
    private readonly TareasDb _db;

    public TareasService(TareasDb db)
    {
        _db = db;
    }

    public async Task<List<Tarea>> GetTareasAsync()
    {
        return await _db.Tareas
            .Include(t => t.Estado)
            .OrderByDescending(t => t.FechaCreacion)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<List<EstadoEntidad>> GetEstadosAsync()
    {
        return await _db.Estados
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Tarea?> GetTareaByIdAsync(int id)
    {
        return await _db.Tareas
            .Include(t => t.Estado)
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<Tarea> CreateTareaAsync(TareaCrear dto)
    {
        var tarea = new Tarea
        {
            Descripcion = dto.Descripcion.Trim(),
            EstadoId = dto.EstadoId,
            Completada = dto.Completada || dto.EstadoId == 4,
            FechaCreacion = DateTime.UtcNow,
            FechaFinaliza = dto.Completada ? dto.FechaFinaliza ?? DateTime.UtcNow : null
        };

        _db.Tareas.Add(tarea);
        await _db.SaveChangesAsync();
        
        await _db.Entry(tarea).Reference(t => t.Estado).LoadAsync();
        return tarea;
    }

    public async Task<Tarea?> UpdateTareaAsync(int id, TareaActualizar dto)
    {
        var tarea = await _db.Tareas.FindAsync(id);
        if (tarea is null) return null;

        tarea.Descripcion = dto.Descripcion.Trim();
        tarea.EstadoId = dto.EstadoId;
        tarea.Completada = dto.Completada || dto.EstadoId == 4;
        tarea.FechaFinaliza = tarea.Completada ? (tarea.FechaFinaliza ?? DateTime.UtcNow) : null;
        tarea.FechaModificacion = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        await _db.Entry(tarea).Reference(t => t.Estado).LoadAsync();
        return tarea;
    }

    public async Task<bool> DeleteTareaAsync(int id)
    {
        var tarea = await _db.Tareas.FindAsync(id);
        if (tarea is null) return false;

        _db.Tareas.Remove(tarea);
        await _db.SaveChangesAsync();
        return true;
    }
}