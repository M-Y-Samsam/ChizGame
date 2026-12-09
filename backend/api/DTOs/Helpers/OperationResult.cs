using System.Runtime.InteropServices;

namespace api.DTOs.Helpers;

public record OperationResult<T>(
    bool IsSuccess,
    T? Result,
    CustomError? Error
)
{
    public static OperationResult<T> Success(T result)
    {
        return new OperationResult<T>(true, result, null);
    }
    public static OperationResult<T> Failure(CustomError error)
    {
        return new OperationResult<T>(false, default, error);
    }
}

public record OperationResult(
    bool IsSuccess,
    CustomError? Error,
    string? Message
)
{
    public static OperationResult Success(string message)
    {
        return new OperationResult(true, null, message);
    }
    public static OperationResult Failure(CustomError error)
    {
        return new OperationResult(false, error, null);
    }
}

public record CustomError(
    Enum Code,
    [Optional] string? Message
);