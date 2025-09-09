using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace TareasApi.Migrations
{
    /// <inheritdoc />
    public partial class NormalizacionEstados : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Estado",
                table: "Tareas",
                newName: "EstadoId");

            migrationBuilder.CreateTable(
                name: "Estados",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Estado = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Estados", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "Estados",
                columns: new[] { "Id", "Estado" },
                values: new object[,]
                {
                    { 1, "sinIniciar" },
                    { 2, "enProceso" },
                    { 3, "bloqueada" },
                    { 4, "completada" },
                    { 5, "cancelada" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tareas_EstadoId",
                table: "Tareas",
                column: "EstadoId");

            migrationBuilder.AddForeignKey(
                name: "FK_Tareas_Estados_EstadoId",
                table: "Tareas",
                column: "EstadoId",
                principalTable: "Estados",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tareas_Estados_EstadoId",
                table: "Tareas");

            migrationBuilder.DropTable(
                name: "Estados");

            migrationBuilder.DropIndex(
                name: "IX_Tareas_EstadoId",
                table: "Tareas");

            migrationBuilder.RenameColumn(
                name: "EstadoId",
                table: "Tareas",
                newName: "Estado");
        }
    }
}
