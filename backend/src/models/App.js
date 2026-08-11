import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';

// 앱 메타데이터. appId는 슬러그(PK), packageId는 안드로이드 패키지명(유니크)
export const App = sequelize.define(
  'App',
  {
    appId: {
      type: DataTypes.STRING(64),
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    packageId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    iconUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    // 업로드된 아이콘의 S3 객체키(외부 URL 사용 시 null)
    iconKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'apps',
  }
);
