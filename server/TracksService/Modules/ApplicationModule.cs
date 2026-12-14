using Autofac;
using TracksService.Services;

namespace TracksService.Modules;

public class ApplicationModule : Module
{
    protected override void Load(ContainerBuilder builder)
    {
        // Регистрируем сервисы как Singleton (один экземпляр на всё время работы приложения)
        builder.RegisterType<MinioStorageService>()
               .AsSelf()
               .SingleInstance();

        builder.RegisterType<TrackRepository>()
               .AsSelf()
               .SingleInstance();
    }
}
