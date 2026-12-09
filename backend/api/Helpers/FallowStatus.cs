namespace api.Helpers;

public class FallowStatus
{
    public bool IsSuccess { get; set; }
    public string KnownAs { get; set; } = string.Empty;
    public bool IsAlreadyFallowed { get; set; }
    public bool IsFallowingThemself { get; set; }
    public bool IsTargetMemberNotfound { get; set; }   
}