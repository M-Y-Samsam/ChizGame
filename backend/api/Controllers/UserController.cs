using api.DTOs.Helpers;
using api.Enums;
using api.Extensions.Validations;
using Microsoft.AspNetCore.Authorization;

namespace api.Controllers;

[Authorize]
public class UserController(IUserRepository userRepository) : BaseApiController
{
    [HttpPut("update")]
    public async Task<ActionResult<Response>> UpdateById(UserUpdateDto userInput, CancellationToken cancellationToken)
    {
        var userIdHashed = User.GetHashedUserId();

        if (userIdHashed is null) return Unauthorized("you are not login. Please login again");

        OperationResult<UpdateResult> opResult = await userRepository.UpdateByIdAsync(userIdHashed, userInput, cancellationToken);

        return opResult.IsSuccess
        ? Ok(new Response(Message: "User has been updated successfully"))
        : opResult.Error?.Code switch
        {
            ErrorCode.Unauthorized => Unauthorized(opResult.Error.Message),
            ErrorCode.WrongCreds => BadRequest(opResult.Error.Message),
            _ => BadRequest("something went wrong. Please try again.")
        };
    }

    [HttpPost("upload-photo")]
    public async Task<ActionResult<Response>> UploadPhoto([AllowedFileExtensions, FileSize(50_000, 4_000_000)] IFormFile file, CancellationToken cancellationToken)
    {
        if (file is null) return BadRequest("no file selcted for this request");

        string? userIdHashed = User.GetHashedUserId();

        if (userIdHashed is null) return BadRequest("you are not logged in. please log in again");

        OperationResult<Photo> opResult = await userRepository.UploadPhotoAsync(file, userIdHashed, cancellationToken);

        return opResult.IsSuccess
        ? Ok(new Response(Message: "photo upload successfully."))
        : opResult.Error?.Code switch
        {
            ErrorCode.Unauthorized => Unauthorized(opResult.Error.Message),
            ErrorCode.WrongCreds => BadRequest(opResult.Error.Message),
            _ => BadRequest("something went wrong. Please try again.")
        };
    }

    [HttpDelete("delete-photo")]
    public async Task<ActionResult<Response>> DeletePhoto(CancellationToken cancellationToken)
    {
        string? userIdHashed = User.GetHashedUserId();

        if (string.IsNullOrEmpty(userIdHashed)) return Unauthorized("you are not logged in. please log in again");

        OperationResult<UpdateResult> opResult = await userRepository.DeleltePhotoAsync(userIdHashed, cancellationToken);

        return opResult.IsSuccess
        ? Ok(new Response(Message: "photo deleted successfully."))
        : opResult.Error?.Code switch
        {
            ErrorCode.Unauthorized => Unauthorized(opResult.Error.Message),
            ErrorCode.WrongCreds => BadRequest(opResult.Error.Message),
            _ => BadRequest("something went wrong. Please try again.")
        };
    }
}