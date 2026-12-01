export const backendUrl = (import.meta.env.VITE_SIGNHUB_URL || '').trim().replace(/\/+$/, '')

export async function request(path, { token, body, method = body ? 'POST' : 'GET', signal } = {}) {
  let response
  try {
    response = await fetch(`${backendUrl}/api${path}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Không thể kết nối máy chủ SignHub.')
  }
  const payload = await response.json().catch(() => null)
  if (!response.ok || payload?.success !== true) {
    const error = new Error(payload?.message || 'Máy chủ SignHub trả về phản hồi không hợp lệ.')
    error.status = response.status
    throw error
  }
  return payload.data
}

export function initials(name) {
  return name
    .trim()
    .split(/\s+/u)
    .slice(-2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export function mapPerson(user) {
  const name = user.fullName || user.username || 'Người dùng'
  return { id: user.id, name, initials: initials(name), tone: 'mint', online: user.isOnline }
}

const timeFormat = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('vi-VN')

function formatTime(value, format = timeFormat) {
  const date = new Date(value)
  return value && Number.isFinite(date.getTime()) ? format.format(date) : ''
}

export function mapConversation(data, userId) {
  const members = data.members ?? []
  const peer = members.find((member) => String(member.id) !== String(userId))
  const group = data.type === 'GROUP'
  const name = group ? data.name || 'Hội thoại nhóm' : mapPerson(peer ?? {}).name
  return {
    id: data.id,
    peerId: group ? null : peer?.id,
    group,
    memberCount: members.length,
    name,
    initials: initials(name),
    tone: group ? 'violet' : 'mint',
    online: !group && peer?.isOnline,
    preview: data.lastMessage || 'Chưa có tin nhắn',
    time: formatTime(data.lastMessageAt),
    unread:
      !data.isLastMessageRead &&
      data.lastMessageSenderId != null &&
      String(data.lastMessageSenderId) !== String(userId)
        ? 1
        : 0,
  }
}

export function mapMessage(data, userId) {
  const own = String(data.senderId) === String(userId)
  const fallback = { IMAGE: '[Hình ảnh]', STICKER: '[Nhãn dán]', FILE: '[Tệp đính kèm]' }
  return {
    id: data.id ?? data._id,
    own,
    text: data.content || fallback[data.type] || 'Tin nhắn',
    time: formatTime(data.createdAt),
    day: formatTime(data.createdAt, dateFormat),
    timestamp: Date.parse(data.createdAt) || 0,
    sender: own ? '' : data.sender?.fullName || data.sender?.username,
  }
}
