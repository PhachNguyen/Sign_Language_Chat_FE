export const callsHref = '#/ung-dung/cuoc-goi'

export const pageHashes = {
  about: '',
  calls: callsHref,
  chat: '#/ung-dung/tin-nhan',
  contacts: '#/ung-dung/ban-be',
  practice: '#/ung-dung/thuc-hanh',
  settings: '#/ung-dung/cai-dat',
  workflow: '#/ung-dung/cach-hoat-dong',
  guide: '#/ung-dung/huong-dan',
  auth: '#/ung-dung/tai-khoan',
}

export function pageFromHash(hash) {
  return Object.keys(pageHashes).find((page) => pageHashes[page] === hash) ?? 'about'
}
