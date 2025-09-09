using Microsoft.EntityFrameworkCore;
using TareasApi.Models;

namespace TareasApi.Data;

public class TareasDb : DbContext
{
    public TareasDb(DbContextOptions<TareasDb> opt) : base(opt) { }
    public DbSet<Tarea> Tareas => Set<Tarea>();
    public DbSet<EstadoEntidad> Estados => Set<EstadoEntidad>();
    
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Tarea>(e =>
        {
            e.Property(x => x.Descripcion).HasMaxLength(500).IsRequired();
            e.HasIndex(x => x.FechaCreacion);
        });

        b.Entity<EstadoEntidad>(e =>
        {
            e.ToTable("Estados");
            e.HasData(
                new EstadoEntidad { Id = 1, Estado = "sinIniciar" },
                new EstadoEntidad { Id = 2, Estado = "enProceso" },
                new EstadoEntidad { Id = 3, Estado = "bloqueada" },
                new EstadoEntidad { Id = 4, Estado = "completada" },
                new EstadoEntidad { Id = 5, Estado = "cancelada" }
            );
        });
    }
}