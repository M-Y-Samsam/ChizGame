using api.DTOs;
using api.DTOs.Helpers;
using MongoDB.Driver;

namespace api.Interfaces;

public interface IAccountRepository
{
    public Task<OperationResult<LoggedInDto>> RegisterAsync(RegisterDto userInput, CancellationToken cancellationToken);
    public Task<OperationResult<LoggedInDto>> LoginAsync(LogInDto userInput, CancellationToken cancellationToken);
    public Task<OperationResult<DeleteResult>> DeleteResultAsync(string userIdHashed, CancellationToken cancellationToken);
    public Task<OperationResult<LoggedInDto>> ReloadLoggedInAsync(string userIdHashed, string Token, CancellationToken cancellationToken);
    public Task<UpdateResult?> UpdateLastActive(string userIdHashed, CancellationToken cancellationToken);
}