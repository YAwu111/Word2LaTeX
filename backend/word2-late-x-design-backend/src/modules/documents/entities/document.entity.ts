import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

export enum DocumentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', length: 12 })
  userId: string;

  @Column({ name: 'user_username', length: 20 })
  userUsername: string;

  @ManyToOne(() => User, (user) => user.documents, { onDelete: 'CASCADE' })
  @JoinColumn([
    { name: 'user_id', referencedColumnName: 'id' },
    { name: 'user_username', referencedColumnName: 'username' },
  ])
  user: User;

  @Column({ name: 'original_name' })
  originalName: string;

  @Column({ name: 'stored_name' })
  storedName: string;

  @Column({ name: 'mime_type' })
  mimeType: string;

  @Column({ type: 'integer' })
  size: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: DocumentStatus.PENDING,
  })
  status: DocumentStatus;

  @Column({ name: 'storage_path' })
  storagePath: string;

  @Column({ name: 'latex_path', type: 'varchar', length: 1024, nullable: true })
  latexPath: string | null;

  @Column({ name: 'error_message', type: 'varchar', length: 2000, nullable: true })
  errorMessage: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
