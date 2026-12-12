using api.DTOs.Helpers;

namespace api.Interfaces;

public interface IUserRepository
{
    public Task<OperationResult<UpdateResult>> UpdateByIdAsync(string userIdHashed, UserUpdateDto userInput, CancellationToken cancellationToken);
    public Task<OperationResult<Photo>> UploadPhotoAsync(IFormFile file, string userIdHashed, CancellationToken cancellationToken);
    public Task<OperationResult<UpdateResult>> DeleltePhotoAsync(string userIdHashed, CancellationToken cancellationToken);
    public Task<ObjectId?> GetObjectIdByUserNameAsync(string userName, CancellationToken cancellationToken);
}