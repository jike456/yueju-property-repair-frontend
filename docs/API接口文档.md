# 悦居物业报修系统 API 接口文档

## 概述

- **基础路径**：`/api`
- **响应格式**：统一 JSON，包含 `code`（1 成功，0 失败）、`msg`（提示信息）、`data`（返回数据）
- **认证方式**：除登录、注册外，其他接口需在请求头携带 `Authorization: Bearer <token>`

---

## 1. 用户管理

### 1.1 用户注册

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/users/register` |
| 认证 | 否 |
| 描述 | 业主或维修工自助注册 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名，唯一 |
| password | string | 是 | 密码（明文，后端加密） |
| realName | string | 是 | 真实姓名 |
| phone | string | 是 | 手机号，唯一 |
| role | int | 是 | 1-业主 2-维修工 |
| idCard | string | 否 | 身份证号 |
| buildingNo | string | 否 | 楼栋号（业主必填） |
| unitNo | string | 否 | 单元号（业主可选） |
| roomNo | string | 否 | 房间号（业主必填） |
| area | number | 否 | 房屋面积（业主可选） |
| moveInDate | string | 否 | 入住日期 yyyy-MM-dd |
| skillType | string | 否 | 技能类型（维修工） |
| workYears | int | 否 | 工作年限（维修工） |

**响应示例**

```json
{ "code": 1, "msg": "注册成功", "data": { "userId": 101 } }
```

---

### 1.2 用户登录

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/users/login` |
| 认证 | 否 |
| 描述 | 账号密码登录，返回 Token |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| account | string | 是 | 用户名或手机号 |
| password | string | 是 | 密码 |

**响应示例**

```json
{
  "code": 1,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "userId": 80,
    "username": "admin",
    "realName": "系统管理员",
    "role": 3,
    "avatar": null
  }
}
```

---

### 1.3 分页查询用户（管理员）

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/users` |
| 认证 | 是 |
| 描述 | 管理员分页查询用户 |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| page | 否 | 1 | 页码 |
| pageSize | 否 | 10 | 每页条数 |
| role | 否 | - | 1-业主 2-维修工 3-管理员 |
| status | 否 | - | 0-禁用 1-启用 |
| keyword | 否 | - | 用户名/姓名/手机号 |

**响应示例**

```json
{
  "code": 1,
  "data": {
    "total": 2,
    "rows": [
      {
        "id": 101,
        "username": "zhangsan",
        "realName": "张三",
        "phone": "13800138000",
        "role": 1,
        "status": 1,
        "createTime": "2023-01-01 10:00:00",
        "ownerInfo": { "buildingNo": "1", "unitNo": "2", "roomNo": "301", "area": 120.5 }
      }
    ]
  }
}
```

---

### 1.4 添加用户（管理员）

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/users` |
| 认证 | 是（管理员） |
| 描述 | 管理员后台添加用户 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 初始密码 |
| realName | string | 是 | 真实姓名 |
| phone | string | 是 | 手机号 |
| role | int | 是 | 1-业主 2-维修工 3-管理员 |
| status | int | 否 | 默认 1 |
| idCard | string | 否 | 身份证号 |
| buildingNo | string | 否 | 楼栋号（业主必填） |
| unitNo | string | 否 | 单元号 |
| roomNo | string | 否 | 房间号（业主必填） |
| area | number | 否 | 房屋面积 |
| moveInDate | string | 否 | 入住日期 |
| skillType | string | 否 | 技能类型（维修工） |
| workYears | int | 否 | 工作年限（维修工） |

---

### 1.5 修改用户状态（管理员）

| 项目 | 说明 |
|------|------|
| 路径 | `PUT /api/users/{id}/status` |
| 认证 | 是（管理员） |
| 描述 | 启用或禁用用户 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | int | 是 | 0-禁用 1-启用 |

---

## 2. 公告管理

### 2.1 分页查询公告

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/announcements` |
| 认证 | 是 |
| 描述 | 分页获取公告列表 |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| page | 否 | 1 | 页码 |
| pageSize | 否 | 10 | 每页条数 |
| status | 否 | - | 0-草稿 1-已发布 2-已过期 |

---

### 2.2 获取最新公告

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/announcements/latest` |
| 认证 | 是 |
| 描述 | 获取最新 N 条公告（业主首页） |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| limit | 否 | 5 | 条数 |

---

## 3. 故障类型管理

### 3.1 获取故障类型树

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/fault-types/tree` |
| 认证 | 是 |
| 描述 | 获取故障类型树（报修选择） |

**响应示例**

```json
{
  "code": 1,
  "data": [
    {
      "id": 1,
      "typeName": "电路故障",
      "children": [
        { "id": 6, "typeName": "跳闸断电", "children": null },
        { "id": 7, "typeName": "灯泡损坏", "children": null }
      ]
    }
  ]
}
```

---

## 4. 报修工单管理

### 4.1 业主提交报修

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/orders` |
| 认证 | 是（业主） |
| 描述 | 业主创建报修工单 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| faultTypeId | number | 是 | 故障类型 ID（二级） |
| title | string | 是 | 报修标题 |
| description | string | 是 | 故障描述 |
| images | array | 否 | 图片 URL 数组 |
| appointmentTime | string | 否 | 预约时间 yyyy-MM-dd HH:mm:ss |
| addressDetail | string | 否 | 详细地址，不传用业主默认 |
| priority | int | 否 | 1-低 2-中 3-高 4-紧急 |

**响应示例**

```json
{ "code": 1, "data": { "orderId": 1001, "orderNo": "YX202503150001" } }
```

---

### 4.2 业主分页查询自己的工单

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/orders/my` |
| 认证 | 是（业主） |
| 描述 | 业主查看自己的报修记录 |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| page | 否 | 1 | 页码 |
| pageSize | 否 | 10 | 每页条数 |
| status | 否 | - | 0-6 工单状态 |

---

### 4.3 管理员分页查询所有工单

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/orders` |
| 认证 | 是（管理员） |
| 描述 | 管理员查看所有工单 |

**Query 参数**

| 参数 | 必填 | 说明 |
|------|------|------|
| page | 否 | 页码 |
| pageSize | 否 | 每页条数 |
| status | 否 | 工单状态 |
| priority | 否 | 优先级 |
| ownerId | 否 | 业主 ID |
| repairmanId | 否 | 维修工 ID |
| startTime | 否 | 创建起始时间 |
| endTime | 否 | 创建结束时间 |

---

### 4.4 获取工单详情

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/orders/{id}` |
| 认证 | 是 |
| 描述 | 获取工单详情（含业主、处理过程、评价） |

---

### 4.5 管理员派单

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/orders/{id}/dispatch` |
| 认证 | 是（管理员） |
| 描述 | 将工单指派给维修工 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| repairmanId | number | 是 | 维修工 ID |

---

### 4.6 维修工接单

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/orders/{id}/accept` |
| 认证 | 是（维修工） |
| 描述 | 维修工确认接单 |

---

### 4.7 维修工开始维修

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/orders/{id}/start` |
| 认证 | 是（维修工） |
| 描述 | 维修工开始处理工单 |

---

### 4.8 维修工完成维修

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/orders/{id}/complete` |
| 认证 | 是（维修工） |
| 描述 | 维修工完成维修，上传处理信息 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| processNote | string | 否 | 处理备注 |
| processImages | array | 否 | 处理图片 URL 数组 |
| materialUsed | string | 否 | 使用材料 |

---

### 4.9 取消工单

| 项目 | 说明 |
|------|------|
| 路径 | `PUT /api/orders/{id}/cancel` |
| 认证 | 是（业主/管理员） |
| 描述 | 业主或管理员取消工单 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| cancelReason | string | 否 | 取消原因 |

---

## 5. 评价管理

### 5.1 提交评价

| 项目 | 说明 |
|------|------|
| 路径 | `POST /api/orders/{orderId}/evaluation` |
| 认证 | 是（业主） |
| 描述 | 业主对已完成工单评价 |

**请求体 (JSON)**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| score | number | 是 | 1-5 分 |
| content | string | 否 | 评价内容 |
| images | array | 否 | 评价图片 URL 数组 |
| anonymous | boolean | 否 | 是否匿名，默认 false |

---

### 5.2 获取评价详情

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/orders/{orderId}/evaluation` |
| 认证 | 是 |
| 描述 | 获取指定工单的评价信息 |

---

## 6. 数据统计

### 6.1 报修类型分布

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/statistics/fault-type-distribution` |
| 认证 | 是 |
| 描述 | 统计各故障类型工单数量 |

**Query 参数**

| 参数 | 必填 | 说明 |
|------|------|------|
| startDate | 否 | 开始日期 yyyy-MM-dd |
| endDate | 否 | 结束日期 yyyy-MM-dd |

**响应示例**

```json
{ "code": 1, "data": [{ "typeName": "电路故障", "count": 15 }, { "typeName": "水管漏水", "count": 8 }] }
```

---

### 6.2 工单完成率趋势

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/statistics/order-completion-trend` |
| 认证 | 是 |
| 描述 | 按天/周/月统计工单完成情况 |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| startDate | 是 | - | 开始日期 |
| endDate | 是 | - | 结束日期 |
| interval | 否 | day | day/week/month |

**响应示例**

```json
{ "code": 1, "data": [{ "date": "2025-03-01", "total": 10, "completed": 8 }] }
```

---

### 6.3 维修工绩效排行

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/statistics/repairman-ranking` |
| 认证 | 是 |
| 描述 | 按完成数和评分排行维修工 |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| startDate | 否 | - | 开始日期 |
| endDate | 否 | - | 结束日期 |
| limit | 否 | 10 | 返回条数 |

---

## 7. 消息通知

### 7.1 分页查询当前用户的消息

| 项目 | 说明 |
|------|------|
| 路径 | `GET /api/notifications` |
| 认证 | 是 |
| 描述 | 获取当前用户消息列表 |

**Query 参数**

| 参数 | 必填 | 默认 | 说明 |
|------|------|------|------|
| page | 否 | 1 | 页码 |
| pageSize | 否 | 10 | 每页条数 |
| isRead | 否 | - | 0-未读 1-已读，不传查全部 |

---

### 7.2 标记消息已读

| 项目 | 说明 |
|------|------|
| 路径 | `PUT /api/notifications/{id}/read` |
| 认证 | 是 |
| 描述 | 将指定消息标记为已读 |

---

### 7.3 标记所有消息已读

| 项目 | 说明 |
|------|------|
| 路径 | `PUT /api/notifications/read-all` |
| 认证 | 是 |
| 描述 | 将当前用户所有未读消息标记为已读 |

---

## 附录

### 通用响应码

| code | 含义 |
|------|------|
| 1 | 成功 |
| 0 | 失败（具体错误见 msg） |
| 401 | 未认证或 token 无效 |
| 403 | 无权限 |
| 500 | 服务器内部错误 |

### 工单状态

| 值 | 含义 |
|------|------|
| 0 | 待派单 |
| 1 | 待处理 |
| 2 | 处理中 |
| 3 | 待确认 |
| 4 | 已完成 |
| 5 | 已取消 |
| 6 | 已拒绝 |

### 用户角色

| 值 | 含义 |
|------|------|
| 1 | 业主 |
| 2 | 维修工 |
| 3 | 管理员 |

### 消息类型

| 值 | 含义 |
|------|------|
| 1 | 系统通知 |
| 2 | 工单提醒 |
| 3 | 评价提醒 |

---

## 8. 上传与文件管理（图片）

### 8.1 上传文件
- **路径**：`POST /api/files/upload`
- **认证**：需要 JWT（Authorization: Bearer <token>）
- **Content-Type**：`multipart/form-data`
- **字段名**：`file`

**响应格式**
```json
{
  "code": 1,
  "msg": "success",
  "data": {
    "url": "https://qczajmnsaztb.sealoshzh.site/uploads/2025/03/04/xxx.jpg"
  }
}
```

### 8.2 删除文件
- **路径**：`DELETE /api/files?url=...`
- **认证**：需要登录（Authorization: Bearer <token>）
- **参数**：
  - `url`：上传返回的完整地址（或服务端允许的 uploads 相对路径），注意在 Query 中进行 URL 编码

**幂等**：文件不存在时仍返回成功，避免重复点击报错。

