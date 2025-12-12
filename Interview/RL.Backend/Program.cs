using System.Text.Json;
using Microsoft.AspNetCore.OData;
using RL.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddMediatR(typeof(Program));
builder.Services.AddSqlite<RLContext>("Data Source=Database.db");
//builder.Services.AddControllers()
//    .AddOData(options => options.Select().Filter().Expand().OrderBy())
//    .AddJsonOptions(options => options.JsonSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase);
builder.Services.AddControllers()
    .AddOData(options => options.Select().Filter().Expand().OrderBy())
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.WriteIndented = true;
    });

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.OperationFilter<EnableQueryFiler>();
});
var corsPolicy = "allowLocal";
builder.Services.AddCors(options =>
{
    options.AddPolicy(name: corsPolicy,
    policy =>
    {
        policy.WithOrigins("http://localhost:3001").AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

// apply pending migrations at startup (dev convenience)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<RLContext>();
    db.Database.Migrate();
}


app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "RL v1");
    c.RoutePrefix = string.Empty;
});

app.UseHttpsRedirection();

app.UseCors(corsPolicy);

app.UseAuthorization();

app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<RLContext>();

    // Raw SQL for creating the table if it doesn't exist.
    // Note: SQLite uses TEXT for dates here; EF's timestamp logic still works.
    var sql = @"
    CREATE TABLE IF NOT EXISTS ProcedureAssignments (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        PlanId INTEGER NOT NULL,
        ProcedureId INTEGER NOT NULL,
        UserId INTEGER NOT NULL,
        UserName TEXT,
        CreateDate TEXT,
        UpdateDate TEXT,
        FOREIGN KEY(PlanId) REFERENCES Plans(PlanId),
        FOREIGN KEY(ProcedureId) REFERENCES Procedures(ProcedureId)
    );
    CREATE INDEX IF NOT EXISTS IX_ProcedureAssignments_Plan_Procedure_User ON ProcedureAssignments (PlanId, ProcedureId, UserId);
    ";

    try
    {
        db.Database.ExecuteSqlRaw(sql);
        // optional: ensure foreign keys enforced for sqlite (should be enabled by EF by default)
        db.Database.ExecuteSqlRaw("PRAGMA foreign_keys = ON;");
    }
    catch (Exception ex)
    {
        // log — safe to ignore in dev but useful if something goes wrong
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Error creating ProcedureAssignments table at startup");
    }
}

app.Run();