using api.Extensions;
using Microsoft.AspNetCore.Authorization;

namespace api.Controllers;

[Authorize(Policy = "RequiredAdminRole")]
public class AdminController(IAdminRepository _adminRepository) : BaseApiController
{
    [HttpGet("user-with-roles")]
    public async Task<ActionResult<IEnumerable<UserWithRoleDto>>> UserWithRoles()
    {
        IEnumerable<UserWithRoleDto> gamers = await _adminRepository.GetUsersWithRolesAsync();

        return !gamers.Any() ? NoContent() : Ok(gamers);
    }

    [HttpPut("delete-user/{targetUserName}")]
    public async Task<ActionResult<Response>> DeleteUser(string targetUserName, CancellationToken cancellationToken)
    {
        string? userIdHashed = User.GetHashedUserId();

        if (userIdHashed is null) return Unauthorized();

        DeleteResult? deleteResult = await _adminRepository.DeletUserAsync(targetUserName, cancellationToken);

        return deleteResult is null 
        ? BadRequest("Delete user failed try again")
        : Ok(new Response(Message: "User deleted successfully"));
    }
}