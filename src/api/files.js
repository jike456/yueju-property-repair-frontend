import request from '../utils/request'

// 删除已上传文件
// 后端约定：DELETE /api/files?url=...
export function deleteFileByUrl(url) {
  return request({
    url: '/files',
    method: 'delete',
    params: { url }
  })
}

