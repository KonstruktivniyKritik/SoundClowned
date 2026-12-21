using Autofac;
using Autofac.Extensions.DependencyInjection;
using TracksService.Modules;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using TracksService.Models;
using TracksService.Services;
using Microsoft.IdentityModel.Tokens;


var builder = WebApplication.CreateBuilder(args);

// 1. Подменяем стандартный DI-контейнер на Autofac
builder.Host.UseServiceProviderFactory(new AutofacServiceProviderFactory());

// 2. Регистрируем наш модуль с зависимостями
builder.Host.ConfigureContainer<ContainerBuilder>(containerBuilder =>
{
    containerBuilder.RegisterModule(new ApplicationModule());
});

var jwtSecret = builder.Configuration["JwtSettings:Secret"]
    ?? throw new InvalidOperationException("JwtSettings:Secret не настроен.");
var jwtIssuer = builder.Configuration["JwtSettings:Issuer"];
var jwtAudience = builder.Configuration["JwtSettings:Audience"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false; // Чтобы клеймы "id" и "sub" не переименовывались
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

app.UseAuthentication();
app.UseAuthorization();

var tracksGroup = app.MapGroup("/api/tracks");

// 1. Получить все треки (для общей ленты)
tracksGroup.MapGet("/", async (TrackRepository repo) =>
{
    var tracks = await repo.GetAllAsync();
    return Results.Ok(tracks);
});

// 2. Получить треки текущего пользователя по id из JWT
tracksGroup.MapGet("/my", async (ClaimsPrincipal user, TrackRepository repo) =>
{
    var userId = user.FindFirst("id")?.Value;
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    var tracks = await repo.GetByOwnerIdAsync(userId);
    return Results.Ok(tracks);
}).RequireAuthorization();

// 3. Загрузить новый трек (файл + название)
tracksGroup.MapPost("/upload", async (
    [FromForm] string title,
    IFormFile file,
    ClaimsPrincipal user,
    MinioStorageService storage,
    TrackRepository repo) =>
{
    var userId = user.FindFirst("id")?.Value;
    var username = user.FindFirst("sub")?.Value ?? "Unknown Artist";

    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    if (file == null || file.Length == 0)
        return Results.BadRequest(new { message = "Аудиофайл не выбран." });

    var audioUrl = await storage.UploadAudioAsync(file);

    var track = new TrackDocument
    {
        OwnerId = userId,
        Artist = username,
        Title = string.IsNullOrWhiteSpace(title) ? Path.GetFileNameWithoutExtension(file.FileName) : title,
        AudioUrl = audioUrl,
        CreatedAt = DateTime.UtcNow
    };

    await repo.CreateAsync(track);
    return Results.Ok(track);
})
.RequireAuthorization()
.DisableAntiforgery(); // Обязательно для загрузки файлов в Minimal API

// 4. Удалить трек (только владелец трека)
tracksGroup.MapDelete("/{id}", async (
    string id,
    ClaimsPrincipal user,
    MinioStorageService storage,
    TrackRepository repo) =>
{
    var userId = user.FindFirst("id")?.Value;
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    var track = await repo.GetByIdAsync(id);
    if (track == null)
        return Results.NotFound(new { message = "Трек не найден." });

    // Защита от удаления чужих треков (IDOR)
    if (track.OwnerId != userId)
        return Results.Forbid();

    // Удаляем файл из S3 (MinIO) и запись из MongoDB
    await storage.DeleteAudioAsync(track.AudioUrl);
    await repo.DeleteAsync(id);

    return Results.NoContent();
}).RequireAuthorization();

tracksGroup.MapGet("/user/{userId}", async (string userId, TrackRepository repo) =>
{
    var tracks = await repo.GetByOwnerIdAsync(userId);
    return Results.Ok(tracks);
});

app.Run();
