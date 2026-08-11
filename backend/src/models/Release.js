import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';

// 앱의 릴리스(버전). (appId, versionCode) 유니크.
export const Release = sequelize.define(
  'Release',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    appId: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    versionCode: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    versionName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    apkKey: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    size: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    sha256: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    changelog: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    mandatory: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'releases',
    // 유니크 인덱스가 (appId, versionCode) 조회/정렬도 커버하므로 별도 인덱스는 불필요
    indexes: [{ unique: true, fields: ['appId', 'versionCode'] }],
  }
);
