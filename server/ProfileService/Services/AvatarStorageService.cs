using Minio;
using Minio.DataModel.Args;

namespace ProfileService.Services;

public class AvatarStorageService
{
    private readonly IMinioClient _minioClient;
    private readonly string _bucketName;
    private readonly string _publicBaseUrl;

    public AvatarStorageService(IConfiguration config)
    {
        var endpoint = config["Minio:Endpoint"] ?? "minio:9000";
        var accessKey = config["Minio:AccessKey"] ?? "soundclowned_admin";
        var secretKey = config["Minio:SecretKey"] ?? "minio_strong_password";
        _bucketName = config["Minio:BucketName"] ?? "avatars";
        _publicBaseUrl = config["Minio:PublicUrl"] ?? "http://localhost";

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

        public async Task<string> UploadAvatarAsync(IFormFile file)
    {
        await EnsureBucketExistsAsync();

        var extension = Path.GetExtension(file.FileName);
        var objectName = $"{Guid.NewGuid()}{extension}";

        using var stream = file.OpenReadStream();
        await _minioClient.PutObjectAsync(new PutObjectArgs()
            .WithBucket(_bucketName)
            .WithObject(objectName)
            .WithStreamData(stream)
            .WithObjectSize(file.Length)
            .WithContentType(file.ContentType ?? "image/jpeg"));

        return $"{_publicBaseUrl}/{_bucketName}/{objectName}";
    }

    public async Task DeleteAvatarAsync(string avatarUrl)
    {
        if (string.IsNullOrWhiteSpace(avatarUrl)) return;

        var objectName = Path.GetFileName(new Uri(avatarUrl).LocalPath);
        if (string.IsNullOrEmpty(objectName)) return;

        await _minioClient.RemoveObjectAsync(
            new RemoveObjectArgs()
                .WithBucket(_bucketName)
                .WithObject(objectName));
    }

}
