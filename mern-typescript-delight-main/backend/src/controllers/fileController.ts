
import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../db';

export const getProjectFiles = async (req: AuthRequest, res: Response) => {
    try {
        const projectId = req.params.projectId as string;
        const userId = req.user?.id;

        // Verify project ownership
        const project = await prisma.project.findFirst({
            where: { id: projectId, userId },
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        const files = await prisma.projectFile.findMany({
            where: { projectId },
            orderBy: { createdAt: 'asc' },
        });

        res.json(files);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch files' });
    }
};

export const createFile = async (req: AuthRequest, res: Response) => {
    try {
        const { projectId, name, content, fileType } = req.body;
        const userId = req.user?.id;

        const project = await prisma.project.findFirst({
            where: { id: projectId, userId },
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        const file = await prisma.projectFile.create({
            data: {
                name,
                content: content || '',
                fileType: fileType || 'tex',
                projectId,
            },
        });

        res.status(201).json(file);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create file' });
    }
};

export const updateFile = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const { content } = req.body;
        const userId = req.user?.id;

        const file = await prisma.projectFile.findUnique({
            where: { id },
            include: { project: true },
        });

        if (!file || file.project.userId !== userId) {
            return res.status(404).json({ error: 'File not found' });
        }

        const updatedFile = await prisma.projectFile.update({
            where: { id },
            data: { content },
        });

        res.json(updatedFile);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update file' });
    }
};

export const deleteFile = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const userId = req.user?.id;

        const file = await prisma.projectFile.findUnique({
            where: { id },
            include: { project: true },
        });

        // @ts-ignore
        if (!file || file.project.userId !== userId) {
            return res.status(404).json({ error: 'File not found' });
        }

        await prisma.projectFile.delete({
            where: { id },
        });

        res.json({ message: 'File deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete file' });
    }
};

