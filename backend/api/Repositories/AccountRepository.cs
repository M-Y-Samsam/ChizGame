using api.DTOs.Helpers;
using api.Enums;
using AspNetCore.Identity.MongoDbCore.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;

namespace api.Repositories
{
    [AllowAnonymous]
    public class AccountRepository : IAccountRepository
    {
        #region Mongodb
        private readonly IMongoCollection<Gamer> _collection;
        private readonly ITokenService _tokenService;
        private readonly UserManager<Gamer> _userManager;
        // Dependency Injection
        public AccountRepository(IMongoClient client, IMyMongoDbSettings dbSettings, ITokenService tokenService, UserManager<Gamer> userManager)
        {
            var dbName = client.GetDatabase(dbSettings.DatabaseName);
            _collection = dbName.GetCollection<Gamer>("gamers");
            _userManager = userManager;
            _tokenService = tokenService;
        }
        #endregion

        public async Task<OperationResult<LoggedInDto>> RegisterAsync(RegisterDto userInput, CancellationToken cancellationToken)
        {
            Gamer gamer = Mappers.ConvertRegisterDtoToGamer(userInput);

            IdentityResult userCreationResult = await _userManager.CreateAsync(gamer, userInput.Password);

            if (!userCreationResult.Succeeded)
            {
                return OperationResult<LoggedInDto>.Failure(
                    new CustomError(
                        Code: ErrorCode.NetIdentityFailed,
                        Message: userCreationResult.Errors.Select(e => e.Description).FirstOrDefault()
                    )
                );
            }

            IdentityResult roleReslt = await _userManager.AddToRoleAsync(gamer, "gamer");

            if (!roleReslt.Succeeded)
            {
                return OperationResult<LoggedInDto>.Failure(
                    new CustomError(
                        Code: ErrorCode.NetIdentityRoleFailed,
                        Message: roleReslt.Errors.Select(e => e.Description).FirstOrDefault()
                    )
                );
            }

            string? token = await _tokenService.CreateTokenAsync(gamer, cancellationToken);

            if (string.IsNullOrEmpty(token))
            {
                return OperationResult<LoggedInDto>.Failure(
                    new CustomError(
                        Code: ErrorCode.TokenGenerationFailed,
                        Message: "Token generation failed"
                    )
                );
            }

            return OperationResult<LoggedInDto>.Success(Mappers.ConvertGamerToLoggedInDto(gamer, token));
        }

        public async Task<OperationResult<LoggedInDto>> LoginAsync(LogInDto userInput, CancellationToken cancellationToken)
        {
            Gamer? gamer = await _userManager.FindByNameAsync(userInput.Name);

            if (gamer is null)
            {
                return OperationResult<LoggedInDto>.Failure(
                    new CustomError(
                        Code: ErrorCode.WrongCreds,
                        Message: "Wrong Creds!"
                    )
                );
            }

            bool isPassCorrect = await _userManager.CheckPasswordAsync(gamer, userInput.Password);

            if (!isPassCorrect)
            {
                return OperationResult<LoggedInDto>.Failure(
                    new CustomError(
                        Code: ErrorCode.WrongCreds,
                        Message: "Wrong creds!"
                    )
                );
            }

            string? token = await _tokenService.CreateTokenAsync(gamer, cancellationToken);

            if (string.IsNullOrEmpty(token))
                return OperationResult<LoggedInDto>.Failure(
                    new CustomError(
                        Code: ErrorCode.TokenGenerationFailed,
                        Message: "Token generation failed"
                    )
                );

            return OperationResult<LoggedInDto>.Success(Mappers.ConvertGamerToLoggedInDto(gamer, token));
        }

        [Authorize]
        public async Task<OperationResult<DeleteResult>> DeleteResultAsync(string userIdHashed, CancellationToken cancellationToken)
        {
            ObjectId? userId = await _tokenService.GetActualUserIdAsync(userIdHashed, cancellationToken);

            if (userId is null) return OperationResult<DeleteResult>.Failure(
                new CustomError(
                    Code: ErrorCode.Unauthorized,
                    Message: "You are not login. Please login again."
                )
            );

            Gamer gamer = await _collection.Find<Gamer>(doc => doc.Id == userId).FirstOrDefaultAsync(cancellationToken);

            // if (gamer is null) return OperationResult<DeleteResult>.Failure(
            //     new CustomError(
            //         Code: ErrorCode.Unauthorized
            //         Message: "You are not login. Please login again."
            //     )
            // );

            return OperationResult<DeleteResult>.Success(
                await _collection.DeleteOneAsync<Gamer>(doc => doc.Id == userId, cancellationToken)
                );
        }

        public async Task<OperationResult<LoggedInDto>> ReloadLoggedInAsync(string userIdHashed, string Token, CancellationToken cancellationToken)
        {
            ObjectId? userId = await _tokenService.GetActualUserIdAsync(userIdHashed, cancellationToken);

            if (userId is null) return OperationResult<LoggedInDto>.Failure(
                new CustomError(
                    Code: ErrorCode.Unauthorized,
                    Message: "You are not login. Please login again."
                )
            );

            Gamer? gamer = await _collection.Find(doc => doc.Id == userId).FirstOrDefaultAsync(cancellationToken);

            return OperationResult<LoggedInDto>.Success(Mappers.ConvertGamerToLoggedInDto(gamer, Token));
        }

        public async Task<UpdateResult?> UpdateLastActive(string userIdHashed, CancellationToken cancellationToken)
        {
            if (userIdHashed is null) return null;

            UpdateDefinition<Gamer> updateLastActive = Builders<Gamer>.Update
            .Set(user => user.LastActive, DateTime.UtcNow);

            ObjectId? userId = await _tokenService.GetActualUserIdAsync(userIdHashed, cancellationToken);

            return await _collection.UpdateOneAsync(doc => doc.Id == userId, updateLastActive, null, cancellationToken);
        }
    }
}