using MongoDB.Driver;
using TracksService.Models;

namespace TracksService.Services;

public class TrackRepository
{
    private readonly IMongoCollection<TrackDocument> _tracks;

    public TrackRepository(IConfiguration config)
    {
        var connectionString = config["MongoDb:ConnectionString"] ?? "mongodb://mongodb:27017";
        var databaseName = config["MongoDb:DatabaseName"] ?? "soundclowned_music";

        var client = new MongoClient(connectionString);
        var database = client.GetDatabase(databaseName);
        _tracks = database.GetCollection<TrackDocument>("tracks");
    }

    public async Task<List<TrackDocument>> GetByOwnerIdAsync(string ownerId)
    {
        return await _tracks
            .Find(t => t.OwnerId == ownerId)
            .SortByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task<List<TrackDocument>> GetAllAsync()
    {
        return await _tracks
            .Find(_ => true)
            .SortByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task CreateAsync(TrackDocument track)
    {
        await _tracks.InsertOneAsync(track);
    }

        public async Task<TrackDocument?> GetByIdAsync(string id)
    {
        return await _tracks
            .Find(t => t.Id == id)
            .FirstOrDefaultAsync();
    }

    public async Task DeleteAsync(string id)
    {
        await _tracks.DeleteOneAsync(t => t.Id == id);
    }

}
