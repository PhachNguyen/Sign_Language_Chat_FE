import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { io } from 'socket.io-client'
import { backendUrl } from '../services/signhub'

const configured = import.meta.env.VITE_SIGNHUB_DEV_CALLS === 'true'
const sameUser = (first, second) =>
  first != null && second != null && String(first) === String(second)

export function useVideoCall(user, notify) {
  const available = computed(() => Boolean(configured && backendUrl && user.value))
  const ready = ref(false)
  const incoming = shallowRef(null)
  const state = ref('')
  const local = shallowRef(null)
  const remote = shallowRef(null)
  const receivedCaption = ref('')
  let socket
  let call
  let invitationTimer

  function finish(signal = true) {
    clearTimeout(invitationTimer)
    const current = call
    const target = current?.peerId ?? incoming.value?.fromUserId
    call = null
    incoming.value = null
    if (signal && target != null && socket?.connected) socket.emit('end_call', { toUserId: target })
    current?.peer?.close()
    local.value?.getTracks().forEach((track) => track.stop())
    local.value = null
    remote.value = null
    receivedCaption.value = ''
    state.value = ''
  }

  function fail(message) {
    finish()
    notify(message)
  }

  function handleCaptionChannel(current, channel) {
    current.channel = channel
    channel.onmessage = ({ data }) => {
      if (call === current && typeof data === 'string') receivedCaption.value = data.slice(0, 240)
    }
  }

  async function createPeer(current) {
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.RTCPeerConnection) {
      throw new Error('Trình duyệt cần HTTPS hoặc localhost và hỗ trợ WebRTC.')
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: current.isVideo,
    })
    if (call !== current) {
      stream.getTracks().forEach((track) => track.stop())
      return null
    }
    local.value = stream
    const configuredIce = import.meta.env.VITE_SIGNHUB_ICE_SERVERS
    const iceServers = configuredIce
      ? JSON.parse(configuredIce)
      : [{ urls: 'stun:stun.l.google.com:19302' }]
    const peer = new RTCPeerConnection({ iceServers })
    current.peer = peer
    for (const track of stream.getTracks()) peer.addTrack(track, stream)
    peer.ontrack = ({ streams, track }) => {
      if (call === current) remote.value = streams[0] ?? new MediaStream([track])
    }
    peer.onconnectionstatechange = () => {
      if (call !== current) return
      if (peer.connectionState === 'connected') {
        clearTimeout(invitationTimer)
        state.value = 'Đã kết nối'
      } else if (peer.connectionState === 'failed') fail('Không thể thiết lập kết nối WebRTC.')
      else if (peer.connectionState === 'disconnected') state.value = 'Đang khôi phục cuộc gọi…'
    }
    peer.onicecandidate = ({ candidate }) => {
      if (call !== current || !candidate) return
      if (!current.announced) current.localIce.push(candidate)
      else socket.emit('ice_candidate', { toUserId: current.peerId, candidate })
    }
    peer.ondatachannel = ({ channel }) => handleCaptionChannel(current, channel)
    return peer
  }

  async function setRemote(current, offer) {
    await current.peer.setRemoteDescription(offer)
    if (call !== current) return
    const queued = current.remoteIce.splice(0)
    for (const candidate of queued) await current.peer.addIceCandidate(candidate)
  }

  function announce(current, event, payload) {
    socket.emit(event, { ...payload, toUserId: current.peerId })
    current.announced = true
    for (const candidate of current.localIce.splice(0)) {
      socket.emit('ice_candidate', { toUserId: current.peerId, candidate })
    }
  }

  async function begin(peerId, invitation = null) {
    if (!socket?.connected || call || peerId == null) return false
    const current = {
      peerId,
      isVideo: invitation?.isVideo !== false,
      localIce: [],
      remoteIce: invitation?.candidates ?? [],
    }
    call = current
    incoming.value = null
    clearTimeout(invitationTimer)
    invitationTimer = setTimeout(() => fail('Cuộc gọi đã hết thời gian chờ.'), 45000)
    state.value = 'Đang mở thiết bị…'
    try {
      const peer = await createPeer(current)
      if (!peer) return false
      if (invitation) {
        await setRemote(current, invitation.offer)
        if (call !== current) return false
        await peer.setLocalDescription(await peer.createAnswer())
        if (call !== current) return false
        announce(current, 'answer_call', { answer: peer.localDescription })
        state.value = 'Đang kết nối…'
      } else {
        handleCaptionChannel(current, peer.createDataChannel('signa-captions'))
        await peer.setLocalDescription(await peer.createOffer())
        if (call !== current) return false
        announce(current, 'call_user', {
          offer: peer.localDescription,
          callId: crypto.randomUUID(),
          isVideo: true,
        })
        state.value = 'Đang chờ người nhận…'
      }
      return true
    } catch (error) {
      if (call === current)
        fail(
          error.name === 'NotAllowedError'
            ? 'Cần cấp quyền camera và micro để tham gia cuộc gọi.'
            : 'Không thể mở thiết bị hoặc tạo kết nối WebRTC.',
        )
      return false
    }
  }

  function connect() {
    if (!available.value) return
    const connection = io(backendUrl, { forceNew: true, autoConnect: false })
    socket = connection
    socket.on('connect', () => {
      connection.emit('join_user', user.value.id)
      ready.value = true
    })
    socket.on('disconnect', () => {
      ready.value = false
      if (call || incoming.value) {
        finish(false)
        notify('Đã mất kết nối SignHub.')
      }
    })
    socket.on('incoming_call', (data) => {
      if (!data?.offer || !data.fromUserId || sameUser(data.fromUserId, user.value.id)) return
      if (incoming.value || call) return
      incoming.value = { ...data, candidates: [] }
      invitationTimer = setTimeout(() => finish(), 45000)
    })
    socket.on('call_answered', async ({ fromUserId, answer }) => {
      const current = call
      if (
        !sameUser(current?.peerId, fromUserId) ||
        current.peer?.signalingState !== 'have-local-offer'
      )
        return
      try {
        await setRemote(current, answer)
        if (call === current && current.peer.connectionState !== 'connected')
          state.value = 'Đang kết nối…'
      } catch {
        if (call === current) fail('Không thể xử lý phản hồi cuộc gọi.')
      }
    })
    socket.on('ice_candidate', ({ fromUserId, candidate }) => {
      if (!candidate) return
      if (sameUser(call?.peerId, fromUserId)) {
        if (call.peer?.remoteDescription) call.peer.addIceCandidate(candidate).catch(() => {})
        else if (call.remoteIce.length < 128) call.remoteIce.push(candidate)
      } else if (
        sameUser(incoming.value?.fromUserId, fromUserId) &&
        incoming.value.candidates.length < 128
      ) {
        incoming.value.candidates.push(candidate)
      }
    })
    socket.on('call_ended', ({ fromUserId }) => {
      if (!sameUser(call?.peerId ?? incoming.value?.fromUserId, fromUserId)) return
      finish(false)
      notify('Người bên kia đã kết thúc cuộc gọi.')
    })
    socket.connect()
  }

  function disconnect() {
    finish()
    socket?.disconnect()
    socket = null
    ready.value = false
  }

  watch(
    user,
    () => {
      disconnect()
      connect()
    },
    { immediate: true },
  )
  onBeforeUnmount(disconnect)

  return {
    available,
    ready,
    state,
    local,
    remote,
    incoming,
    receivedCaption,
    finish,
    begin,
    sendCaption(text) {
      if (call?.channel?.readyState === 'open') call.channel.send(text)
    },
  }
}
