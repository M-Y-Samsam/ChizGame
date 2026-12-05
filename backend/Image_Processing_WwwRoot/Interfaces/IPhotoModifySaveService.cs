using Image_Processing_WwwRoot.Helpers;
using Microsoft.AspNetCore.Http;
using MongoDB.Bson;

namespace Image_Processing_WwwRoot.Interfaces;

public interface IPhotoModifySaveService
{
    public Task<string> ConvertToWebp(IFormFile formFile, string userId, PhotoCategory photoCategory, PhotoType photoType);
    public Task<string> ResizeImageByScale(IFormFile formFile, string userId, int standardSizeIndex, PhotoCategory photoCategory);
    public Task<string> ResizeByPixel(IFormFile formFile, string userId, int widthIn, int heightIn, PhotoCategory photoCategory, PhotoType photoType);
    public Task<string> ResizeByPixel_Square(IFormFile formFile, string userId, int side, PhotoCategory photoCategory);
    public Task<string> Crop(IFormFile formFile, string userId, int widthIn, int heightIn, PhotoCategory photoCategory);
    public Task<string> Crop_Square(IFormFile formFile, string userId, int side, PhotoCategory photoCategory);
    public Task<string> CropWithOriginalSide_Square(IFormFile formFile, string userId, PhotoCategory photoCategory);
    public Task<string> SaveImageAsIs(IFormFile formFile, string userId, int operation, PhotoCategory photoCategory);
    public Task<string> SaveGamePhotoAsIs(IFormFile formFile, string userId, int operation, PhotoCategory photoCategory, PhotoType photoType);
}