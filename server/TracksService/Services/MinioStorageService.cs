using Minio;
using Minio.DataModel.Args;

namespace TracksService.Services;

public class MinioStorageService
{
    private readonly IMinioClient _minioClient;
    private readonly string _bucketName;
    private readonly string _publicBaseUrl;

    public MinioStorageService(IConfiguration config)
    {
        var endpoint = config["Minio:Endpoint"] ?? "minio:9000";
        var accessKey = config["Minio:AccessKey"] ?? "soundclowned_admin";
        var secretKey = config["Minio:SecretKey"] ?? "minio_strong_password";
        _bucketName = config["Minio:BucketName"] ?? "tracks";
        _publicBaseUrl = config["Minio:PublicUrl"] ?? "http://localhost:9000";

        _minioClient = new MinioClient()
            .WithEndpoint(endpoint)
            .WithCredentials(accessKey, secretKey)
            .WithSSL(false)
            .Build();
    }

    public async Task EnsureBucketExistsAsync()
    {
        var exists = await _minioClient.BucketExistsAsync(
            new BucketExistsArgs().WithBucket(_bucketName));

        if (!exists)
        {
            await _minioClient.MakeBucketAsync(
                new MakeBucketArgs().WithBucket(_bucketName));
        }

        // Политика публичного чтения объектов из бакета tracks
        var policyJson = $$"""
        {
          "Version": "2012-10-17",
          "Statement": [
            {
              "Effect": "Allow",
              "Principal": { "AWS": ["*"] },
              "Action": ["s3:GetObject"],
              "Resource": ["arn:aws:s3:::{{_bucketName}}/*"]
            }
          ]
        }
        """;

        await _minioClient.SetPolicyAsync(
            new SetPolicyArgs()
                .WithBucket(_bucketName)
                .WithPolicy(policyJson));
    }

    public async Task<string> UploadAudioAsync(IFormFile file)
    {
        await EnsureBucketExistsAsync();

        var extension = Path.GetExtension(file.FileName);
        var objectName = $"{Guid.NewGuid()}{extension}";

        using var stream = file.OpenReadStream();
        var putArgs = new PutObjectArgs()
            .WithBucket(_bucketName)
            .WithObject(objectName)
            .WithStreamData(stream)
            .WithObjectSize(file.Length)
            .WithContentType(file.ContentType ?? "audio/mpeg");

        await _minioClient.PutObjectAsync(putArgs);

        return $"{_publicBaseUrl}/{_bucketName}/{objectName}";
    }

    public async Task DeleteAudioAsync(string audioUrl)
    {
        if (string.IsNullOrWhiteSpace(audioUrl)) return;

        // Из ссылки вида "http://localhost:9000/tracks/guid.mp3" достаём имя файла "guid.mp3"
        var uri = new Uri(audioUrl);
        var objectName = Path.GetFileName(uri.LocalPath);

        if (string.IsNullOrEmpty(objectName)) return;

        await _minioClient.RemoveObjectAsync(
            new RemoveObjectArgs()
                .WithBucket(_bucketName)
                .WithObject(objectName));
    }
}
