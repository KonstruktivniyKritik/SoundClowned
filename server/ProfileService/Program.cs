using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using ProfileService.Models;
using ProfileService.Services;

var builder = WebApplication.CreateBuilder(args);

// Подключаем DI-контейнер Jab, сгенерированный на этапе компиляции
var jabProvider = new ProfileServiceProvider(builder.Configuration);
builder.Services.AddSingleton(jabProvider);
builder.Services.AddSingleton(sp => jabProvider.GetService<AvatarStorageService>());
builder.Services.AddSingleton(sp => jabProvider.GetService<ProfileRepository>());

var jwtSecret = builder.Configuration["JwtSettings:Secret"]
    ?? throw new InvalidOperationException("JwtSettings:Secret не настроен.");
var jwtIssuer = builder.Configuration["JwtSettings:Issuer"];
var jwtAudience = builder.Configuration["JwtSettings:Audience"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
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

var profilesGroup = app.MapGroup("/api/profiles");

// 1. Получить профиль любого артиста по userId (публичный)
profilesGroup.MapGet("/{userId}", async (string userId, ProfileRepository repo) =>
{
    var profile = await repo.GetByUserIdAsync(userId);
    if (profile == null)
    {
        return Results.Ok(new ArtistProfile { UserId = userId });
    }
    return Results.Ok(profile);
});

// 2. Обновить текстовые данные своего профиля
profilesGroup.MapPut("/me", async (
    UpdateProfileDto dto,
    ClaimsPrincipal user,
    ProfileRepository repo) =>
{
    var userId = user.FindFirst("id")?.Value;
    var defaultName = user.FindFirst("sub")?.Value ?? "Artist";
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    var existing = await repo.GetByUserIdAsync(userId) ?? new ArtistProfile { UserId = userId };
    existing.DisplayName = string.IsNullOrWhiteSpace(dto.DisplayName) ? defaultName : dto.DisplayName.Trim();
    existing.Bio = dto.Bio?.Trim() ?? string.Empty;
    existing.City = dto.City?.Trim() ?? string.Empty;

    await repo.UpsertAsync(existing);
    return Results.Ok(existing);
}).RequireAuthorization();

// 3. Загрузить новую аватарку в MinIO (старую не удаляем)
profilesGroup.MapPost("/avatar", async (
    IFormFile file,
    ClaimsPrincipal user,
    AvatarStorageService storage,
    ProfileRepository repo) =>
{
    var userId = user.FindFirst("id")?.Value;
    var defaultName = user.FindFirst("sub")?.Value ?? "Artist";
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    if (file == null || file.Length == 0)
        return Results.BadRequest(new { message = "Файл изображения не выбран." });

    var existing = await repo.GetByUserIdAsync(userId) ?? new ArtistProfile
    {
        UserId = userId,
        DisplayName = defaultName
    };

    existing.AvatarUrl = await storage.UploadAvatarAsync(file);
    await repo.UpsertAsync(existing);

    return Results.Ok(existing);
})
.RequireAuthorization()
.DisableAntiforgery();

// 4. Удалить текущую аватарку по запросу пользователя
profilesGroup.MapDelete("/avatar", async (
    ClaimsPrincipal user,
    AvatarStorageService storage,
    ProfileRepository repo) =>
{
    var userId = user.FindFirst("id")?.Value;
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    var existing = await repo.GetByUserIdAsync(userId);
    if (existing == null || string.IsNullOrWhiteSpace(existing.AvatarUrl))
        return Results.NotFound(new { message = "Аватарка не установлена." });

    await storage.DeleteAvatarAsync(existing.AvatarUrl);
    existing.AvatarUrl = string.Empty;
    await repo.UpsertAsync(existing);

    return Results.Ok(existing);
}).RequireAuthorization();


app.Run();
