import request from '../utils/request'

export function createOrder(data) {
  return request({
    url: '/orders',
    method: 'post',
    data
  })
}

export function fetchMyOrders(params) {
  return request({
    url: '/orders/my',
    method: 'get',
    params
  })
}

export function fetchAllOrders(params) {
  return request({
    url: '/orders',
    method: 'get',
    params
  })
}

// 维修工分页查询自己的工单（后端按当前登录维修工过滤）
export function fetchRepairmanOrders(params) {
  return request({
    url: '/orders/repairman',
    method: 'get',
    params
  })
}

export function fetchOrderDetail(id) {
  return request({
    url: `/orders/${id}`,
    method: 'get'
  })
}

export function dispatchOrder(id, repairmanId) {
  return request({
    url: `/orders/${id}/dispatch`,
    method: 'post',
    data: { repairmanId }
  })
}

export function acceptOrder(id) {
  return request({
    url: `/orders/${id}/accept`,
    method: 'post'
  })
}

export function startOrder(id) {
  return request({
    url: `/orders/${id}/start`,
    method: 'post'
  })
}

export function completeOrder(id, data) {
  return request({
    url: `/orders/${id}/complete`,
    method: 'post',
    data
  })
}

export function cancelOrder(id, cancelReason) {
  return request({
    url: `/orders/${id}/cancel`,
    method: 'put',
    data: { cancelReason }
  })
}

export function submitEvaluation(orderId, data) {
  return request({
    url: `/orders/${orderId}/evaluation`,
    method: 'post',
    data
  })
}

export function fetchEvaluation(orderId) {
  return request({
    url: `/orders/${orderId}/evaluation`,
    method: 'get'
  })
}

