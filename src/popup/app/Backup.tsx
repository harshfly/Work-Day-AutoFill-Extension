import React, { FC, useState } from 'react'
import { KEY, parseBackup } from './backup'

export const Backup: FC = () => {
  const [status, setStatus] = useState('')

  const exportAnswers = async () => {
    const data = await chrome.storage.local.get(KEY)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    link.download = 'workday-autofill-answers.json'
    link.click()
  }

  const importAnswers = async (file?: File) => {
    if (!file) return
    try {
      await chrome.storage.local.set(parseBackup(await file.text()))
      setStatus('Imported. Reload the job page.')
    } catch (e) {
      setStatus(e.message)
    }
  }

  return (
    <div style={{ padding: 8 }}>
      <button onClick={exportAnswers}>Export answers</button>{' '}
      <label>
        Import (replaces all):{' '}
        <input type="file" accept=".json" onChange={(e) => importAnswers(e.target.files[0])} />
      </label>
      <div>{status}</div>
    </div>
  )
}
