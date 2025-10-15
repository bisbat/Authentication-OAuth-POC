import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn("uuid")
    id: number;

    @Column({nullable: false})
    name: string;

    @Column({unique: true, nullable: false})
    email: string;

    @Column({ nullable: true })
    password: string;

    @Column({ nullable: true })
    tel: string;

    @Column({ nullable: true })
    googleId: string;

    @Column({ nullable: true })
    picture: string;

}
