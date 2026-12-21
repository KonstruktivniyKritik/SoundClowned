using MongoDB.Driver;
using ProfileService.Models;

namespace ProfileService.Services;

public class ProfileRepository
{
    private readonly IMongoCollection<ArtistProfile> _profiles;

    public ProfileRepository(IConfiguration config)
    {
        var connectionString = config["MongoDb:ConnectionString"] ?? "mongodb://mongodb:27017";
        var databaseName = config["MongoDb:DatabaseName"] ?? "soundclowned_profiles";

        var client = new MongoClient(connectionString);
        var database = client.GetDatabase(databaseName);
        _profiles = database.GetCollection<ArtistProfile>("profiles");
    }

    public async Task<ArtistProfile?> GetByUserIdAsync(string userId)
    {
        return await _profiles.Find(p => p.UserId == userId).FirstOrDefaultAsync();
    }

    public async Task UpsertAsync(ArtistProfile profile)
    {
        profile.UpdatedAt = DateTime.UtcNow;
        await _profiles.ReplaceOneAsync(
            p => p.UserId == profile.UserId,
            profile,
            new ReplaceOptions { IsUpsert = true });
    }
}
