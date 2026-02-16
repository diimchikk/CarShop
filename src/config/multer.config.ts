import {diskStorage} from "multer";
import {extname} from "path";
import { randomUUID } from "crypto";


export const multerConfig = {
    storage: diskStorage({
        destination: "./uploads/vehicles",
        filename:(req,file,callback) => {
            const uniquename = `${randomUUID()}${extname(file.originalname)}`;
            callback(null, uniquename);
        },
    }),
    limits:{
        fileSize: 1024 * 1024 * 5, // 5MB
    },
    fileFilter:(req,file,callback) =>{
        if(!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)){
            return callback(new Error("only image files are allowed"), false);
        }
        callback(null, true);
    },
};