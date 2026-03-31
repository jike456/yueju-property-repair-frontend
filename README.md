# 悦居物业报修系统（前端）

基于 **Vue 3 + Vite + Element Plus** 的物业报修系统前端，支持 **业主 / 维修工 / 管理员** 三端业务与统计图表。

## 技术栈
- **Vue 3**
- **Vite**
- **Element Plus**
- **Vue Router**
- **Pinia**
- **Axios**
- **ECharts**

## 功能概览
- **公共**：登录、注册、消息中心、权限路由守卫、顶部导航 + 左侧菜单布局
- <img width="1818" height="896" alt="屏幕截图 2026-03-31 164533" src="https://github.com/user-attachments/assets/ad0c9739-4ea1-4a90-8401-e493f665bec9" />

- **业主端**：
  - 报修创建（故障类型树、优先级、预约时间、图片上传）
  - 我的报修（分页、筛选、取消工单）
  - 报修详情（处理流程、评价入口）
  - 提交评价（含图片上传）
  - <img width="1857" height="660" alt="屏幕截图 2026-03-31 164634" src="https://github.com/user-attachments/assets/e51f01e4-84ca-4a18-b3e3-ab02fc7468db" />

- **维修工端**：
  - 待办工单列表（分页、状态筛选）
  - 接单 / 开始维修 / 完成维修（含处理图片上传、材料记录）
  - 工单详情（业主信息展示）
- **管理员端**：
  - 工单管理（分页、筛选、派单、详情）
  - 用户管理（分页、搜索、新增、启用/禁用、删除）
  - 公告管理（分页、筛选、新增、编辑、发布、详情）
  - 数据统计（饼图/折线图/排行）
  - <img width="1870" height="971" alt="屏幕截图 2026-03-31 164550" src="https://github.com/user-attachments/assets/fe791e2d-6f85-41d4-b269-30041a12cb36" />


## 接口与鉴权
- **基础路径**：`/api`
- **鉴权**：除登录/注册外，接口需 `Authorization: Bearer <token>`
- **上传**：`POST /api/files/upload`（multipart/form-data，字段名 `file`）
- **删除文件**：`DELETE /api/files?url=...`

接口文档见：`docs/API接口文档.md`

## 后端仓库
- Spring Boot 后端：https://github.com/jike456/yueju-property-repair

## 本地启动
```bash
npm install
npm run dev
```

默认端口：`3000`（见 `vite.config.js`）

## 构建与预览
```bash
npm run build
npm run preview
```

## 目录结构（简要）
- `src/api/`：接口封装（users/orders/announcements/statistics/files/upload 等）
- `src/utils/request.js`：Axios 统一封装（自动加 token、统一处理 code/msg/data）
- `src/views/`：页面（auth / owner / repairman / admin / common）
- `src/layouts/MainLayout.vue`：三端统一布局
