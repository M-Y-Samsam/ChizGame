import { PhotoType } from "../enums/photo-type.enum";

export interface GamePhoto {
    smallPhotoUrl: string | null;
    mediumPhotoUrl: string | null;
    bigPhotoUrl: string | null;
    originalPhotoUrl: string | null;
    photoType: PhotoType;
}