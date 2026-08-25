
import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../db';

export const getProjects = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const projects = await prisma.project.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
        });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
};

export const getProject = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const userId = req.user?.id;

        const project = await prisma.project.findFirst({
            where: { id, userId },
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch project' });
    }
};

export const createProject = async (req: AuthRequest, res: Response) => {
    try {
        const { name } = req.body;
        const userId = req.user?.id;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        const project = await prisma.project.create({
            data: {
                name,
                userId: userId!,
            },
        });

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create project' });
    }
};

export const deleteProject = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const userId = req.user?.id;

        await prisma.project.deleteMany({
            where: { id, userId },
        });

        res.json({ message: 'Project deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete project' });
    }
};

