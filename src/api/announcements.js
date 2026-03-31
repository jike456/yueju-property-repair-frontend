import request from '../utils/request'

export function fetchLatestAnnouncements(limit = 5) {
  return request({
    url: '/announcements/latest',
    method: 'get',
    params: { limit }
  })
}

export function fetchAnnouncements(params) {
  return request({
    url: '/announcements',
    method: 'get',
    params
  })
}

export function fetchAnnouncementDetail(id) {
  return request({
    url: `/announcements/${id}`,
    method: 'get'
  })
}

export function createAnnouncement(data) {
  return request({
    url: '/announcements',
    method: 'post',
    data
  })
}

export function updateAnnouncement(id, data) {
  return request({
    url: `/announcements/${id}`,
    method: 'put',
    data
  })
}

export function publishAnnouncement(id) {
  return request({
    url: `/announcements/${id}/publish`,
    method: 'post'
  })
}

