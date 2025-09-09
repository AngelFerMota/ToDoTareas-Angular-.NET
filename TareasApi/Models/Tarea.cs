namespace TareasApi.Models;

public class Tarea
{
    public int Id { get; set; }
    public string Descripcion { get; set; } = "";
    public bool Completada { get; set; }
    public int EstadoId { get; set; }
    public EstadoEntidad? Estado { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;
    public DateTime? FechaFinaliza { get; set; }
    public DateTime? FechaModificacion { get; set; }
}