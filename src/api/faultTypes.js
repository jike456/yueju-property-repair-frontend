import request from '../utils/request'

export function fetchFaultTypeTree() {
  return request({
    url: '/fault-types/tree',
    method: 'get'
  })
}

