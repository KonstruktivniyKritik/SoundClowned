using Jab;

namespace ProfileService.Services;

[ServiceProvider]
[Singleton(typeof(IConfiguration), Instance = nameof(Configuration))]
[Singleton(typeof(AvatarStorageService))]
[Singleton(typeof(ProfileRepository))]
public partial class ProfileServiceProvider
{
    public IConfiguration Configuration { get; }

    public ProfileServiceProvider(IConfiguration configuration)
    {
        Configuration = configuration;
    }
}
