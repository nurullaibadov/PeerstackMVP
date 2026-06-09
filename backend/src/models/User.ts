import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  passwordHash: string;
  profilePhoto?: string; // path to uploaded image
  facePhoto?: string; // path to uploaded face photo
  faceDescriptor?: string; // JSON string of facial descriptor
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserCreationAttributes = Optional<UserAttributes, 'id' | 'profilePhoto' | 'facePhoto' | 'faceDescriptor' | 'createdAt' | 'updatedAt'>;

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public name!: string;
  public email!: string;
  public role!: 'ADMIN' | 'TEACHER' | 'STUDENT';
  public passwordHash!: string;
  public profilePhoto?: string;
  public facePhoto?: string;
  public faceDescriptor?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    role: { type: DataTypes.ENUM('ADMIN', 'TEACHER', 'STUDENT'), allowNull: false, defaultValue: 'STUDENT' },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    profilePhoto: { type: DataTypes.STRING, allowNull: true },
    facePhoto: { type: DataTypes.STRING, allowNull: true },
    faceDescriptor: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
  }
);

export default User;
