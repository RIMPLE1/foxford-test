import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return await this.prisma.task.findMany();
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id,
      },
    });
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async delete(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.prisma.task.delete({
      where: { id: id },
    });
  }

  async create(task: CreateTaskDto) {
    const savedTasks = await this.prisma.task.create({
      data: {
        authorId: 'asf',
        executorId: 'asfd',
        title: task.title,
        description: task.description,
      },
    });
    return savedTasks;
  }

  async update(taskId: string, newData: UpdateTaskDto) {
    const task = await this.prisma.task.findFirst({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const savedTasks = await this.prisma.task.update({
      where: {
        id: taskId,
      },
      data: {
        ...newData,
      },
    });
    return savedTasks;
  }
}
