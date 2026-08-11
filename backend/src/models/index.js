import { sequelize } from '../lib/db.js';
import { App } from './App.js';
import { Release } from './Release.js';

// 관계: App 1 - N Release (앱 삭제 시 릴리스 CASCADE)
App.hasMany(Release, {
  foreignKey: 'appId',
  sourceKey: 'appId',
  as: 'releases',
  onDelete: 'CASCADE',
});
Release.belongsTo(App, {
  foreignKey: 'appId',
  targetKey: 'appId',
  as: 'app',
});

export { sequelize, App, Release };

// 모델 동기화(개인 규모라 sync로 충분)
export async function syncModels() {
  await sequelize.sync();
}
