//uploading files to cloudinary server through "localFilePath" provided to us by Multer

import { v2 as cloudinary } from "cloudinary"
import fs from "fs"

// this config gives permission to user to upload their files by checking their name , key and secret
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});


const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null

        //upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {

            // auto detect which type of file is being uploaded
            resource_type: "auto"
        })
        //file has been added successfully

        console.log("File is uploaded on Cloudinary", response.url);
        //once the file is successfully uploaded it will be unlinked as well
        fs.unlinkSync(localFilePath)
        return response;


    } catch (error) {
        //remove the locally saved temporary file as the upload operation got failed
        fs.unlinkSync(localFilePath)
        return null;
    }
}

function publicIdFromCloudinaryUrl(fileUrl) {
    if (!fileUrl || typeof fileUrl !== "string") return null;
    try {
        // Typical:
        // https://res.cloudinary.com/<cloud>/image/upload/v123/folder/name.jpg
        const urlParts = fileUrl.split("/");
        const uploadIndex = urlParts.findIndex((p) => p === "upload");
        if (uploadIndex < 0) return null;

        let afterUpload = urlParts.slice(uploadIndex + 1);
        // drop transformations if present (anything before version segment)
        const versionIndex = afterUpload.findIndex((p) => /^v\d+$/.test(p));
        if (versionIndex >= 0) {
            afterUpload = afterUpload.slice(versionIndex + 1);
        }
        if (!afterUpload.length) return null;
        let publicId = afterUpload.join("/");
        publicId = publicId.replace(/\.[^/.]+$/, "");
        return publicId || null;
    } catch {
        return null;
    }
}

// Delete by explicit publicId (best path)
const deleteFromCloudinaryByPublicId = async (publicId, resourceType = "image") => {
    try {
        if (!publicId) return null;
        const resolvedType = resourceType === "video" ? "video" : "image";
        return await cloudinary.uploader.destroy(publicId, { resource_type: resolvedType });
    } catch (error) {
        console.error("Error deleting from Cloudinary by public id:", error);
        return null;
    }
};

// Fallback: delete by URL when publicId wasn't stored (legacy records)
const deleteFromCloudinaryByUrl = async (fileUrl, resourceTypeHint = "auto") => {
    try {
        const publicId = publicIdFromCloudinaryUrl(fileUrl);
        if (!publicId) return null;

        // Cloudinary destroy does NOT accept resource_type: 'auto' reliably.
        // Try hint first, then the other type.
        if (resourceTypeHint === "video") {
            const r1 = await deleteFromCloudinaryByPublicId(publicId, "video");
            if (r1?.result && r1.result !== "not found") return r1;
            return await deleteFromCloudinaryByPublicId(publicId, "image");
        }

        if (resourceTypeHint === "image") {
            const r1 = await deleteFromCloudinaryByPublicId(publicId, "image");
            if (r1?.result && r1.result !== "not found") return r1;
            return await deleteFromCloudinaryByPublicId(publicId, "video");
        }

        const rImg = await deleteFromCloudinaryByPublicId(publicId, "image");
        if (rImg?.result && rImg.result !== "not found") return rImg;
        return await deleteFromCloudinaryByPublicId(publicId, "video");
    } catch (error) {
        console.error("Error deleting from Cloudinary by url:", error);
        return null;
    }
};

export {
    uploadOnCloudinary,
    // Backward-compatible alias used by existing controllers
    deleteFromCloudinaryByUrl as deleteFromCloudinary,
    deleteFromCloudinaryByPublicId,
    deleteFromCloudinaryByUrl,
    publicIdFromCloudinaryUrl,
}