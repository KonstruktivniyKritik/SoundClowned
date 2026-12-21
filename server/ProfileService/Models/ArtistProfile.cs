using MongoDB.Bson.Serialization.Attributes;

namespace ProfileService.Models;

public class ArtistProfile
{
    [BsonId]
    public string UserId { get; set; } = string.Empty;

    public string DisplayName { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
