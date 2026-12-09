using System.Runtime.InteropServices;

namespace api.Models;

public record Fallow (
    [Optional][property: BsonId, BsonRepresentation(BsonType.ObjectId)] ObjectId Id,
    ObjectId FallowerId,
    ObjectId FallowedMemberId
);