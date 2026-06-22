import {

  Column,

  CreateDateColumn,

  Entity,

  OneToMany,

  PrimaryColumn,

  UpdateDateColumn,

} from 'typeorm';



import { Document } from '../../documents/entities/document.entity';



@Entity('users')

export class User {

  @PrimaryColumn({ length: 12 })

  id: string;



  @PrimaryColumn({ length: 20 })

  username: string;



  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })

  email: string | null;



  @Column({ type: 'varchar', length: 11, nullable: true, unique: true })

  phone: string | null;



  @Column({ name: 'password_hash' })

  passwordHash: string;



  @OneToMany(() => Document, (document) => document.user)

  documents: Document[];



  @CreateDateColumn({ name: 'registered_at' })

  registeredAt: Date;



  @UpdateDateColumn({ name: 'updated_at' })

  updatedAt: Date;

}


