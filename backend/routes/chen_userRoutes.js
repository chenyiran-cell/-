// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：用户、个人中心与管理员接口路由（统一挂在 /api 前缀下，管理员接口须携带 x-chen-token）

const chenExpress = require('express');
const chenRouter = chenExpress.Router();
const chenUserController = require('../controllers/chen_userController');
const chenAdminContentController = require('../controllers/chen_adminContentController');

// 管理员接口鉴权
function chenAdminAuth(chenReq, chenRes, chenNext) {
  const chenToken = chenReq.headers['x-chen-token'];
  if (!chenUserController.chenCheckToken(chenToken)) {
    return chenRes.json({ code: 401, msg: '管理员登录已失效，请重新登录', data: null });
  }
  chenNext();
}

// 前台用户与个人中心
chenRouter.post('/user/register', chenUserController.chenRegister);
chenRouter.post('/user/login', chenUserController.chenLogin);
chenRouter.get('/user/info', chenUserController.chenUserInfo);
chenRouter.put('/user/password', chenUserController.chenUserPassword);

// 管理员登录与账号管理
chenRouter.post('/admin/login', chenUserController.chenAdminLogin);
chenRouter.get('/admin/stats', chenAdminAuth, chenUserController.chenAdminStats);
chenRouter.get('/admin/users', chenAdminAuth, chenUserController.chenAdminList);
chenRouter.post('/admin/users', chenAdminAuth, chenUserController.chenAdminAdd);
chenRouter.put('/admin/users/:chenId', chenAdminAuth, chenUserController.chenAdminUpdate);
chenRouter.delete('/admin/users/:chenId', chenAdminAuth, chenUserController.chenAdminDelete);

// 管理员图文管理
chenRouter.get('/admin/articles', chenAdminAuth, chenAdminContentController.chenArticleList);
chenRouter.post('/admin/articles', chenAdminAuth, chenAdminContentController.chenArticleAdd);
chenRouter.put('/admin/articles/:chenId', chenAdminAuth, chenAdminContentController.chenArticleUpdate);
chenRouter.delete('/admin/articles/:chenId', chenAdminAuth, chenAdminContentController.chenArticleDelete);

// 管理员天气预报管理
chenRouter.get('/admin/forecast', chenAdminAuth, chenAdminContentController.chenForecastList);
chenRouter.post('/admin/forecast', chenAdminAuth, chenAdminContentController.chenForecastAdd);
chenRouter.put('/admin/forecast/:chenId', chenAdminAuth, chenAdminContentController.chenForecastUpdate);
chenRouter.delete('/admin/forecast/:chenId', chenAdminAuth, chenAdminContentController.chenForecastDelete);

module.exports = chenRouter;
