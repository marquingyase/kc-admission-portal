"use server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function deleteOldImage(url: string) {
    try {
        const parts = url.split("upload/")[1].split("/");
        parts.shift();
        const publicId = parts.join("/").split(".")[0];

        if (!publicId) return { error: "Invalid URL" };

        await cloudinary.uploader.destroy(publicId);
        return { success: true };
    } catch (error) {
        console.error("Cloudinary Deletion Error:", error);
        return { error: "Delete failed" };
    }
}