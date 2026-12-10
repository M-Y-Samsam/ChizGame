    using api.DTOs.Helpers;
using api.Enums;
using Microsoft.AspNetCore.Authorization;

namespace api.Controllers;

public class AccountController(IAccountRepository accountRepository) : BaseApiController
{
    [HttpPost("register")]
    public async Task<ActionResult<LoggedInDto>> Rgister(RegisterDto userInput, CancellationToken cancellationToken)
    {
        if (userInput.Password != userInput.ConfirmPassword)
            return BadRequest("password and confirm Password not match");

        OperationResult<LoggedInDto> opResult = await accountRepository.RegisterAsync(userInput, cancellationToken);

        return opResult.IsSuccess
        ? Ok(opResult.Result)
        : opResult.Error?.Code switch
        {
            ErrorCode.NetIdentityFailed => BadRequest(opResult.Error.Message),
            ErrorCode.NetIdentityRoleFailed => BadRequest(opResult.Error.Message),
            ErrorCode.TokenGenerationFailed => Unauthorized(opResult.Error.Message),
            _ => BadRequest("Something went wrong try again!")
        };
    }

    [HttpPost("Login")]
    public async Task<ActionResult<LoggedInDto>> LogIn(LogInDto userInput, CancellationToken cancellationToken)
    {
        OperationResult<LoggedInDto> opResult = await accountRepository.LoginAsync(userInput, cancellationToken);

        return opResult.IsSuccess
        ? Ok(opResult.Result)
        : opResult.Error?.Code switch
        {
            ErrorCode.WrongCreds => BadRequest(opResult.Error.Message),
            ErrorCode.TokenGenerationFailed => Unauthorized(opResult.Error.Message),
            _ => BadRequest("Something went wrong try again!")
        };
    }

    [Authorize]
    [HttpDelete("delete/{userId}")]
    public async Task<ActionResult<DeleteResult>> DeleteById(string userId, CancellationToken cancellationToken)
    {
        OperationResult<DeleteResult> opResult = await accountRepository.DeleteResultAsync(userId, cancellationToken);
        
        return opResult.IsSuccess
        ? Ok(opResult.Result)
        : opResult.Error?.Code switch
        {
            ErrorCode.Unauthorized => Unauthorized(opResult.Error.Message),
            _ => BadRequest("Something went wrong try again!")
        };
    }

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<LoggedInDto>> ReloadLoggedInUser(CancellationToken cancellationToken)
    {
        string? token = null;

        bool isTokenValid = HttpContext.Request.Headers.TryGetValue("Authorization", out var authHeader);

        if (isTokenValid)
            token = authHeader.ToString().Split(' ').Last();

        if (string.IsNullOrEmpty(token))
            return Unauthorized("Token is expired or invalid. Login again.");

        string? userIdHashed = User.GetHashedUserId();

        if (userIdHashed is null)
            return Unauthorized();

        // get loggedInDto
        OperationResult<LoggedInDto> opResult =
            await accountRepository.ReloadLoggedInAsync(userIdHashed, token, cancellationToken);

        return opResult.IsSuccess
        ? Ok(opResult.Result)
        : opResult.Error?.Code switch
        {
            ErrorCode.Unauthorized => Unauthorized(opResult.Error.Message),
            _ => BadRequest("Something went wrong try again!")
        };
    }

    [HttpGet("get-http")]
    public void GetContect()
    {
        bool isTokenValid = HttpContext.Request.Headers.TryGetValue("Authorization", out var authHeader);

        string token = authHeader.ToString().Split().Last();
    }
}