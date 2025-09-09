using Microsoft.AspNetCore.Http.HttpResults;
using TareasApi.Models;
using TareasApi.Services;

namespace TareasApi.Endpoints;

public static class TareasEndpoints
{
    public static void MapTareasEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api")
            .WithTags("Tareas")
            .WithOpenApi();

        group.MapGet("/tareas", async Task<Results<Ok<List<Tarea>>, ProblemHttpResult>> (ITareasService service) =>
        {
            var tareas = await service.GetTareasAsync();
            return TypedResults.Ok(tareas);
        })
        .WithName("GetTareas")
        .WithSummary("Obtiene todas las tareas ordenadas por fecha de creación");

        group.MapGet("/estados", async Task<Ok<List<EstadoEntidad>>> (ITareasService service) =>
            TypedResults.Ok(await service.GetEstadosAsync()))
        .WithName("GetEstados")
        .WithSummary("Obtiene todos los estados disponibles");

        group.MapGet("/tareas/{id}", async Task<Results<Ok<Tarea>, NotFound>> (int id, ITareasService service) =>
        {
            var tarea = await service.GetTareaByIdAsync(id);
            return tarea is null ? TypedResults.NotFound() : TypedResults.Ok(tarea);
        })
        .WithName("GetTareaById")
        .WithSummary("Obtiene una tarea por su ID");

        group.MapPost("/tareas", async Task<Results<Created<Tarea>, ValidationProblem>> (ITareasService service, TareaCrear dto) =>
        {
            var tarea = await service.CreateTareaAsync(dto);
            return TypedResults.Created($"/api/tareas/{tarea.Id}", tarea);
        })
        .WithName("CreateTarea")
        .WithSummary("Crea una nueva tarea");

        group.MapPut("/tareas/{id}", async Task<Results<Ok<Tarea>, NotFound>> (int id, ITareasService service, TareaActualizar dto) =>
        {
            var tarea = await service.UpdateTareaAsync(id, dto);
            return tarea is null ? TypedResults.NotFound() : TypedResults.Ok(tarea);
        })
        .WithName("UpdateTarea")
        .WithSummary("Actualiza una tarea existente");

        group.MapDelete("/tareas/{id}", async Task<Results<NoContent, NotFound>> (int id, ITareasService service) =>
        {
            var result = await service.DeleteTareaAsync(id);
            return result ? TypedResults.NoContent() : TypedResults.NotFound();
        })
        .WithName("DeleteTarea")
        .WithSummary("Elimina una tarea");
    }
}