import { handlers } from './handlers'

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id || !Object.prototype.hasOwnProperty.call(handlers, message?.method)) {
    return
  }
  handlers[message.method](message.data).then(
    (data) => sendResponse({ ok: true, data }),
    (error) => sendResponse({ ok: false, error: error.message })
  )
  return true // respond asynchronously
})
