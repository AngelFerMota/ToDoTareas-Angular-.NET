using Microsoft.EntityFrameworkCore;
using TareasApi.Data;
using TareasApi.Extensions;
using TareasApi.Endpoints;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddTareasServices(builder.Configuration);

var app = builder.Build();

// Habilitar Swagger
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Tareas API v1");
});

app.UseCors();

// Aplicar migraciones automáticamente (opcional en dev)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<TareasDb>();
    db.Database.Migrate();
}

app.MapTareasEndpoints();

app.Run();