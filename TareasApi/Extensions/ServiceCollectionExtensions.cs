using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using TareasApi.Data;
using Microsoft.OpenApi.Models;
using TareasApi.Services;

namespace TareasApi.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddTareasServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<TareasDb>(opt =>
        {
            var cs = configuration.GetConnectionString("MariaDb");
            opt.UseMySql(cs, ServerVersion.AutoDetect(cs));
        });

        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(c =>
        {
            c.SwaggerDoc("v1", new OpenApiInfo { 
                Title = "Tareas API", 
                Version = "v1",
                Description = "API para gestionar tareas"
            });
        });

        services.AddCors(p => p.AddDefaultPolicy(pol =>
            pol.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

        services.ConfigureHttpJsonOptions(o =>
        {
            o.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
        });

        services.AddScoped<ITareasService, TareasService>();
        
        return services;
    }
}