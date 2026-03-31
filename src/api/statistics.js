import request from '../utils/request'

export function fetchFaultTypeDistribution(params) {
  return request({
    url: '/statistics/fault-type-distribution',
    method: 'get',
    params
  })
}

export function fetchOrderCompletionTrend(params) {
  return request({
    url: '/statistics/order-completion-trend',
    method: 'get',
    params
  })
}

export function fetchRepairmanRanking(params) {
  return request({
    url: '/statistics/repairman-ranking',
    method: 'get',
    params
  })
}

