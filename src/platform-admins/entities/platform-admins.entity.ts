import {
  Entity,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { User } from '../../users/entities/user.entity.js';

@Entity('platform-admins')
export class PlatformAdmins {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, (user) => user.platformAdmin, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;
}
