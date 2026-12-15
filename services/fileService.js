import { v4 as uuidv4 } from "uuid";
import fs from "fs/promises";
import path from "path";

class FileService {
  async saveFile(file) {
    try {
      if (!file) {
        throw new Error("Файл не был передан");
      }

      const MAX_SIZE = 5 * 1024 * 1024;
      if (file.size > MAX_SIZE) {
        throw new Error("Файл превышает допустимый размер (5 МБ)");
      }

      const typesImage = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];

      if (!typesImage.includes(file.mimetype)) {
        throw new Error(
          "Неверный формат файла (разрешены только JPEG, JPG, PNG, GIF, WEBP)"
        );
      }

      const fileType = file.name.split(".").pop();
      const fileName = `${uuidv4()}.${fileType}`;
      const uploadDir = path.resolve("uploads");

      await fs.mkdir(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, fileName);
      await file.mv(filePath);

      return `/uploads/${fileName}`;
    } catch (err) {
      throw new Error(`Ошибка при добавлении файла: ${err.message}`);
    }
  }

  async saveFiles(files) {
    try {
      if (!files) return [];
      const fileArray = Array.isArray(files) ? files : [files];

      const savedPaths = [];
      for (const file of fileArray) {
        const savedPath = await this.saveFile(file);
        savedPaths.push(savedPath);
      }

      return savedPaths;
    } catch (err) {
      throw new Error(`Ошибка при загрузке изображений проекта: ${err.message}`);
    }
  }

  async deleteFile(fileUrl) {
    try {
      if (!fileUrl) return;
      const relativePath = fileUrl.startsWith("/") ? fileUrl.slice(1) : fileUrl;
      const fullPath = path.resolve(relativePath);

      await fs.unlink(fullPath);
    } catch (err) {
      if (err.code !== "ENOENT") {
        console.error(`Ошибка при удалении файла ${fileUrl}:`, err.message);
      }
    }
  }

  async deleteFiles(fileUrls = []) {
    if (!Array.isArray(fileUrls)) return;
    for (const url of fileUrls) {
      await this.deleteFile(url);
    }
  }
}

export default new FileService();
