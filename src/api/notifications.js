import request from '../utils/request'

export function fetchNotifications(params) {
  return request({
    url: '/notifications',
    method: 'get',
    params
  })
}

export function markNotificationRead(id) {
  return request({
    url: `/notifications/${id}/read`,
    method: 'put'
  })
}

export function markAllNotificationsRead() {
  return request({
    url: '/notifications/read-all',
    method: 'put'
  })
}

