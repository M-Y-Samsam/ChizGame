namespace api.Extensions;

public static class ValidationExtension
{
    public static ObjectId? ValidateObjectId(ObjectId? objectId)
    {
        return objectId is null || !objectId.HasValue || objectId.Equals(ObjectId.Empty)
            ? null
            : objectId;
    }
}