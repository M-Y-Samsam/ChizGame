using System.Linq.Expressions;
using api.DTOs.Helpers;
using api.Enums;
using Microsoft.AspNetCore.Authorization;
using MongoDB.Driver.Linq;

namespace api.Repositories;

[Authorize]
public class UserRepository : IUserRepository
{
    private readonly IMongoCollection<Gamer> _collection;
    private readonly ITokenService _tokenService;
    private readonly IPhotoService _photoService;
    private readonly ILogger<UserRepository> _logger;

    public UserRepository(IMongoClient client, IMyMongoDbSettings dbSettings, ITokenService tokenService, IPhotoService photoService, ILogger<UserRepository> logger)
    {
        var dbName = client.GetDatabase(dbSettings.DatabaseName);
        _collection = dbName.GetCollection<Gamer>("gamers");

        _tokenService = tokenService;
        _photoService = photoService;
        _logger = logger;
    }

    public async Task<Gamer?> GetByIdAsync(ObjectId? userId, CancellationToken cancellationToken)
    {
        Gamer? gamer = await _collection.Find(doc => doc.Id == userId).SingleOrDefaultAsync(cancellationToken);

        if (gamer is null) return null;

        return gamer;
    }

    public async Task<ObjectId?> GetObjectIdByUserNameAsync(string userName, CancellationToken cancellationToken)
    {
        ObjectId? userId = await _collection.AsQueryable<Gamer>()
            .Where(gamer => gamer.NormalizedUserName == userName.ToUpper())
            .Select(item => item.Id)
            .SingleOrDefaultAsync(cancellationToken);

            return ValidationExtension.ValidateObjectId(userId);
    }

    public async Task<OperationResult<UpdateResult>> UpdateByIdAsync(string userIdHashed, UserUpdateDto userInput, CancellationToken cancellationToken)
    {
        ObjectId? userId = await _tokenService.GetActualUserIdAsync(userIdHashed, cancellationToken);

        if (userId is null) return OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.Unauthorized,
                Message: "You are not login. Please login again."
            )
        );

        UpdateDefinition<Gamer> updateDef = Builders<Gamer>.Update
        .Set(user => user.UserName, userInput.Name.Trim())
        .Set(user => user.Country, userInput.Country.Trim())
        .Set(user => user.City, userInput.City.Trim());

        UpdateResult result = await _collection.UpdateOneAsync(user => user.Id == userId, updateDef, null, cancellationToken);

        return result.ModifiedCount == 1 || result is not null
        ? OperationResult<UpdateResult>.Success(result)
        : OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.WrongCreds,
                Message: "Update user failed. Please try again."
            )
        );
    }

    public async Task<OperationResult<Photo>> UploadPhotoAsync(IFormFile file, string userIdHashed, CancellationToken cancellationToken)
    {
        ObjectId? userId = await _tokenService.GetActualUserIdAsync(userIdHashed, cancellationToken);

        if (userId is null) return OperationResult<Photo>.Failure(
            new CustomError(
                Code: ErrorCode.Unauthorized,
                Message: "You are not login. Please login again."
            )
        );

        Gamer? gamer = await GetByIdAsync(userId, cancellationToken);

        if (gamer is null) return OperationResult<Photo>.Failure(
            new CustomError(
                Code: ErrorCode.Unauthorized,
                Message: "You are not login. Please login again."
            )
        );

        string[]? imageUrls = await _photoService.AddPhotoToDiskAsync(file, gamer.Photo, userIdHashed);

        if (imageUrls is not null)
        {
            Photo newPhoto;

            newPhoto = Mappers.ConvertPhotoUrlsToPhoto(imageUrls, true);

            UpdateDefinition<Gamer> updateUser = Builders<Gamer>.Update.Set(doc => doc.Photo, newPhoto);

            UpdateResult result = await _collection.UpdateOneAsync(doc => doc.Id == userId, updateUser, null, cancellationToken);

            return result.ModifiedCount == 1 || result is not null
            ? OperationResult<Photo>.Success(newPhoto)
            : OperationResult<Photo>.Failure(
                new CustomError(
                    Code: ErrorCode.WrongCreds,
                    Message: "Uploading photo failed. please tey again."
                )
            );
        }

        return OperationResult<Photo>.Failure(
            new CustomError(
                Code: ErrorCode.WrongCreds,
                Message: "Uploading photo failed. please tey again."
            )
        );
    }

    public async Task<OperationResult<UpdateResult>> DeleltePhotoAsync(string userIdHashed, CancellationToken cancellationToken)
    {
        ObjectId? userId = await _tokenService.GetActualUserIdAsync(userIdHashed, cancellationToken);

        if (userId is null) return OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.Unauthorized,
                Message: "You are not login. Please login again."
            )
        );

        Gamer? gamer = await GetByIdAsync(userId, cancellationToken);

        if (gamer is null) return OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.Unauthorized,
                Message: "You are not login. Please login again."
            )
        );

        Photo? photo = gamer.Photo;

        if (photo is null) return OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.WrongCreds,
                Message: "You are already have not any profile photo."
            )
        );

        bool isDeleteSuccess = await _photoService.DeletePhotoFromDisk(photo);

        if (!isDeleteSuccess) return OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.WrongCreds,
                Message: "Delete photo failed. Please try again."
            )
        );

        UpdateDefinition<Gamer> update = Builders<Gamer>.Update.Unset(gamer => gamer.Photo);

        UpdateResult result = await _collection.UpdateOneAsync<Gamer>(gamer => gamer.Id == userId, update, null, cancellationToken);

        return result.IsModifiedCountAvailable || result is not null
        ? OperationResult<UpdateResult>.Success(result)
        : OperationResult<UpdateResult>.Failure(
            new CustomError(
                Code: ErrorCode.WrongCreds,
                Message: "Delete photo failed. Please try again."
            )
        );
    }
}