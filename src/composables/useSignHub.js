import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { backendUrl, mapConversation, mapMessage, mapPerson, request } from '../services/signhub'

const storageKey = 'signa-signhub'

export function useSignHub(page, notify) {
  const token = ref('')
  const user = ref(null)
  const people = ref([])
  const requests = ref([])
  const conversations = ref([])
  const histories = ref({})
  const olderPages = ref({})
  const error = ref('')
  const connecting = ref(false)
  let refreshJob
  let selection = null
  let sessionController = new AbortController()
  const enabled = Boolean(backendUrl)
  const signedIn = computed(() => Boolean(user.value))

  function reset() {
    sessionController.abort()
    sessionController = new AbortController()
    token.value = ''
    user.value = null
    people.value = []
    requests.value = []
    conversations.value = []
    histories.value = {}
    olderPages.value = {}
    selection = null
    error.value = ''
    try {
      sessionStorage.removeItem(storageKey)
    } catch {
      /* Storage can be disabled. */
    }
  }

  async function api(path, options = {}) {
    const currentToken = token.value
    const signal = sessionController.signal
    try {
      const data = await request(path, { ...options, token: currentToken, signal })
      signal.throwIfAborted()
      return data
    } catch (failure) {
      if (failure.status === 401 && currentToken && !signal.aborted) {
        reset()
        notify('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
      }
      throw failure
    }
  }

  async function authenticate(mode, { name, email, password }) {
    const body =
      mode === 'register'
        ? { fullName: name.trim(), email, password }
        : { emailOrUsername: email, password }
    const session = await request(`/auth/${mode}`, { body })
    reset()
    token.value = session.token
    user.value = session.user
    try {
      sessionStorage.setItem(storageKey, session.token)
    } catch {
      /* Use the in-memory session. */
    }
  }

  async function logout() {
    const oldToken = token.value
    reset()
    if (oldToken) await request('/auth/logout', { token: oldToken, method: 'POST' }).catch(() => {})
  }

  async function restore() {
    if (!enabled) return
    try {
      token.value = sessionStorage.getItem(storageKey) || ''
    } catch {
      return
    }
    if (!token.value) return
    connecting.value = true
    try {
      user.value = await api('/auth/me')
    } catch (failure) {
      if (failure.name !== 'AbortError') error.value = failure.message
    } finally {
      connecting.value = false
    }
  }

  async function loadConversations() {
    const data = await api('/chat/conversations')
    conversations.value = data.map((item) => mapConversation(item, user.value.id))
  }

  async function loadFriends() {
    const [friends, invitations] = await Promise.all([api('/friends'), api('/friends/requests')])
    people.value = friends.map(mapPerson)
    requests.value = invitations.filter(Boolean).map(mapPerson)
  }

  async function loadMessages(id, pageNumber = 1) {
    if (!conversations.value.some((item) => item.id === id)) return
    const data = await api(
      `/chat/conversations/${encodeURIComponent(id)}/messages?page=${pageNumber}&limit=30`,
    )
    const existing = histories.value[id] ?? []
    const incoming = data.messages.map((message) => mapMessage(message, user.value.id))
    const unique = new Map([...existing, ...incoming].map((message) => [message.id, message]))
    histories.value[id] = [...unique.values()].sort((a, b) => a.timestamp - b.timestamp)
    const totalPages = data.totalPages
    const loaded = Math.max(olderPages.value[id]?.loaded ?? 1, pageNumber)
    olderPages.value[id] = { loaded, hasMore: loaded < totalPages }
  }

  async function markRead(id) {
    if (!conversations.value.find((item) => item.id === id)?.unread) return
    await api(`/chat/conversations/${encodeURIComponent(id)}/read`, { method: 'POST' })
    const conversation = conversations.value.find((item) => item.id === id)
    if (conversation) conversation.unread = 0
  }

  async function send(id, text) {
    if (!conversations.value.some((item) => item.id === id)) return false
    const message = await api('/chat/messages', {
      body: { conversationId: id, content: text, type: 'TEXT' },
    })
    const normalized = mapMessage(message, user.value.id)
    const history = histories.value[id] ?? []
    if (!history.some((item) => item.id === normalized.id))
      histories.value[id] = [...history, normalized]
    refresh()
    return true
  }

  async function openPerson(id) {
    const existing = conversations.value.find((item) => String(item.peerId) === String(id))
    if (existing) return existing.id
    const conversation = await api('/chat/conversations', { body: { participantId: id } })
    await loadConversations()
    return conversation.id
  }

  async function updateFriend(action, id) {
    const key = action === 'request' ? 'toUserId' : 'requesterId'
    await api(`/friends/${action}`, { body: { [key]: id } })
    await Promise.all([loadFriends(), loadConversations()])
  }

  function refresh() {
    if (!signedIn.value || refreshJob) return
    const session = sessionController
    refreshJob = (async () => {
      try {
        await loadConversations()
        const id = selection ?? conversations.value[0]?.id
        if (page.value === 'chat' && id != null) {
          await loadMessages(id)
          if (selection === id) await markRead(id)
        }
        error.value = ''
      } catch (failure) {
        if (!session.signal.aborted) error.value = failure.message
      } finally {
        refreshJob = null
        if (session.signal.aborted) refresh()
      }
    })()
  }

  function select(id) {
    selection = id
    refresh()
  }

  watch([signedIn, page], ([active, currentPage], [wasActive]) => {
    if (!active) return
    if (!wasActive || ['contacts', 'calls'].includes(currentPage)) {
      loadFriends().catch((failure) => {
        if (failure.name !== 'AbortError') notify(failure.message)
      })
    }
    refresh()
  })
  const timer = setInterval(() => {
    if (!document.hidden && ['chat', 'contacts', 'calls'].includes(page.value)) refresh()
  }, 3500)
  onBeforeUnmount(() => {
    clearInterval(timer)
    sessionController.abort()
  })
  restore()

  return {
    enabled,
    signedIn,
    user,
    people,
    requests,
    conversations,
    histories,
    olderPages,
    error,
    connecting,
    authenticate,
    logout,
    select,
    send,
    openPerson,
    updateFriend,
    refresh,
    loadOlder: (id) => loadMessages(id, (olderPages.value[id]?.loaded ?? 1) + 1),
    searchUsers: async (query) =>
      (await api(`/auth/users/search?q=${encodeURIComponent(query)}`)).map(mapPerson),
  }
}
