import { computed, ref } from 'vue'
import { chats } from '../conversations'
import { searchKey } from '../search'

export function useConversations() {
  const selectedId = ref(chats[0].id)
  const selected = computed(() => chats.find((chat) => chat.id === selectedId.value))
  const query = ref('')
  const filter = ref('all')
  const drafts = ref({})
  const draft = computed({
    get: () => drafts.value[selectedId.value] ?? '',
    set: (value) => (drafts.value[selectedId.value] = value),
  })
  const sent = ref({})
  const read = ref({})
  const detailsOpen = ref(false)
  const messages = computed(() => [
    ...selected.value.messages,
    ...(sent.value[selectedId.value] ?? []),
  ])
  const unread = (chat) => (read.value[chat.id] ? 0 : (chat.unread ?? 0))
  const unreadCount = computed(() => chats.reduce((total, chat) => total + unread(chat), 0))
  const filtered = computed(() =>
    chats.filter(
      (chat) =>
        searchKey(chat.name).includes(searchKey(query.value)) &&
        (filter.value === 'all' || unread(chat)),
    ),
  )
  const lastMessage = (chat) => sent.value[chat.id]?.at(-1)

  function send() {
    const text = draft.value.trim()
    if (!text) return
    const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(
      new Date(),
    )
    const id = selectedId.value
    sent.value[id] = [...(sent.value[id] ?? []), { text, time, own: true, local: true }]
    draft.value = ''
  }

  function selectChat(id) {
    selectedId.value = id
    read.value[id] = true
  }

  return {
    selectedId,
    selected,
    query,
    filter,
    draft,
    detailsOpen,
    messages,
    unread,
    unreadCount,
    filtered,
    lastMessage,
    send,
    selectChat,
  }
}
