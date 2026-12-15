import Project from "../models/Project.js";
import fileService from "../services/fileService.js";

class ProjectController {
    async GetAll(req, res) {
        try {
            const { city } = req.query;
            const filter = city ? { city } : {};
            
            const projects = await Project.find(filter);
            res.status(200).json(projects);
        } catch (err) {
            res.status(400).json("Ошибка при получении проектов: " + err.message);
        }
    }

    async GetOne(req, res) {
        try {
            const { id } = req.params;
            const project = await Project.findById(id);
            
            if (!project) {
                return res.status(404).json("Проект не найден!");
            }
            
            res.status(200).json(project);
        } catch (err) {
            res.status(400).json("Ошибка при получении проекта: " + err.message);
        }
    }

    async Create(req, res) {
        try {
            let filesPath = [];

            if (req.files && req.files.images) {
                const files = Array.isArray(req.files.images) ? req.files.images : [req.files.images];

                for (const file of files) {
                    const checkFile = await fileService.saveFile(file);

                    if (!checkFile) {
                        return res.status(400).json("Ошибка при сохранении файла");
                    }

                    filesPath.push(checkFile);
                }
            }

            const { title, description, city } = req.body;
            
            const project = await Project.create({
                title,
                description,
                city,
                images: filesPath,
                userId: req.user._id
            });

            res.status(201).json(project);
        } catch (err) {
            res.status(400).json("Ошибка при создании проекта: " + err.message);
        }
    }

    async Update(req, res) {
        try {
            const { id } = req.params;
            const project = await Project.findById(id);

            if (!project) {
                return res.status(404).json("Такого проекта не существует!");
            }

            if (project.userId.toString() !== req.user._id.toString()) {
                return res.status(403).json("Доступ запрещён: вы не владелец проекта");
            }

            const { title, description, city, existingImages } = req.body;
            let filesPath = [];

            if (existingImages) {
                filesPath = JSON.parse(existingImages);
            }

            // 2. Новые загруженные картинки
            if (req.files && req.files.images) {
                const files = Array.isArray(req.files.images) ? req.files.images : [req.files.images];

                for (const file of files) {
                    const checkFile = await fileService.saveFile(file);
                    if (checkFile) {
                        filesPath.push(checkFile);
                    }
                }
            }

            const updatedProject = await Project.findByIdAndUpdate(
                id,
                {
                    title,
                    description,
                    city,
                    images: filesPath
                },
                { new: true, runValidators: true }
            );

            res.status(200).json(updatedProject);
        } catch (err) {
            res.status(400).json("Ошибка при обновлении проекта: " + err.message);
        }
    }

    async Delete(req, res) {
        try {
            const { id } = req.params;
            const project = await Project.findById(id);

            if (!project) {
                return res.status(404).json("Такого проекта не существует!");
            }

            if (project.userId.toString() !== req.user._id.toString()) {
                return res.status(403).json("Доступ запрещён: вы не владелец проекта");
            }

            if (project.images && project.images.length > 0) {
                for (const imagePath of project.images) {
                    await fileService.deleteFile(imagePath);
                }
            }

            await Project.findByIdAndDelete(id);
            res.status(200).json("Проект и его файлы успешно удалены!");
        } catch (err) {
            res.status(400).json("Ошибка при удалении проекта: " + err.message);
        }
    }
}

export default new ProjectController();
