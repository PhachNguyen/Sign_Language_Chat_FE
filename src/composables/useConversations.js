import { computed, ref, watch } from 'vue'
import { chats, people as samplePeople } from '../conversations'
import { searchKey } from '../search'

export function useConversations(hub, notify) {
  const live = hub.signedIn
  const list = computed(() => (live.value ? hub.conversations.value : chats))
  const people = computed(() => (live.value ? hub.people.value : samplePeople))
  const selectedId = ref(chats[0].id)
  const selected = computed(
    () => list.value.find((chat) => chat.id === selectedId.value) ?? list.value[0],
  )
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
  const sending = ref(false)
  const historyPending = ref(false)
  const hasOlder = computed(() => Boolean(hub.olderPages.value[selected.value?.id]?.hasMore))
  const messages = computed(() =>
    live.value
      ? (hub.histories.value[selected.value?.id] ?? [])
      : [...(selected.value?.messages ?? []), ...(sent.value[selectedId.value] ?? [])],
  )
  const unread = (chat) => (!live.value && read.value[chat.id] ? 0 : (chat.unread ?? 0))
  const unreadCount = computed(() => list.value.reduce((total, chat) => total + unread(chat), 0))
  const filtered = computed(() =>
    list.value.filter(
      (chat) =>
        searchKey(chat.name).includes(searchKey(query.value)) &&
        (filter.value === 'all' || unread(chat)),
    ),
  )
  const lastMessage = (chat) => (live.value ? null : sent.value[chat.id]?.at(-1))

  async function send() {
    const text = draft.value.trim()
    if (!text || sending.value) return
    if (live.value) {
      const id = selected.value?.id
      const previous = draft.value
      const user = hub.user.value
      sending.value = true
      try {
        if (
          (await hub.send(id, text)) &&
          hub.user.value === user &&
          drafts.value[id] === previous
        ) {
          drafts.value[id] = ''
        }
      } catch (error) {
        if (error.name !== 'AbortError') notify(error.message)
      } finally {
        sending.value = false
      }
      return
    }
    const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(
      new Date(),
    )
    const id = selectedId.value
    sent.value[id] = [...(sent.value[id] ?? []), { text, time, own: true, local: true }]
    draft.value = ''
  }

  function selectChat(id) {
    selectedId.value = id
    if (live.value) hub.select(id)
    else read.value[id] = true
  }

  async function loadOlder() {
    if (!hasOlder.value || historyPending.value) return
    historyPending.value = true
    try {
      await hub.loadOlder(selected.value.id)
    } catch (error) {
      if (error.name !== 'AbortError') notify(error.message)
    } finally {
      historyPending.value = false
    }
  }

  watch(live, (active) => {
    selectedId.value = active ? null : chats[0].id
    drafts.value = {}
    sent.value = {}
    read.value = {}
    detailsOpen.value = false
  })
  watch([live, list], ([active, items]) => {
    if (active && !items.some((item) => item.id === selectedId.value)) {
      selectedId.value = items[0]?.id ?? null
      hub.select(selectedId.value)
    }
  })

  return {
    live,
    list,
    people,
    sending,
    hasOlder,
    historyPending,
    loadOlder,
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
