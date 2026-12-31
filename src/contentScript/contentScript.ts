import { Server } from '@src/shared/utils/crossContextCommunication/server'
import { EVENT_LISTENER_ID, loadApp } from './app/App'

// Regiser server and methods accessible to injected script.
const server = new Server(process.env.CONTENT_SCRIPT_URL)
for (const method of ['addAnswer', 'updateAnswer', 'getAnswer', 'deleteAnswer']) {
  server.register(method, async (data: unknown) => {
    const res = await chrome.runtime.sendMessage({ method, data })
    if (!res?.ok) throw new Error(res?.error || 'storage unavailable')
    return res.data
  })
}

// inject script
function injectScript(filePath: string) {
  const script = document.createElement('script')
  script.src = chrome.runtime.getURL(filePath)
  script.setAttribute('async', 'true')
  script.type = 'module'
  script.onload = function () {
    script.remove()
  }
  ;(document.head || document.documentElement).appendChild(script)
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SHOW_WHATS_NEW') {
    document.dispatchEvent(new CustomEvent(EVENT_LISTENER_ID))
  }
})

const run = async () => {
  injectScript('inject.js')
  loadApp()
}

run()
