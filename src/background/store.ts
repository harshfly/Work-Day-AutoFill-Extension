import { DataStore } from '../contentScript/utils/storage/DataStore'
import { migrate1010 } from '../contentScript/utils/storage/Answers1010'
import { migrateEducation } from '../contentScript/utils/storage/migrateEducationSectionNames'

let queue: Promise<unknown> = Promise.resolve()
let migrated = false

/** One request at a time, always against freshly loaded data. */
export function withStore<T>(task: (store: DataStore) => T): Promise<T> {
  const run = queue.then(async () => {
    if (!migrated) {
      await migrate1010()
      await migrateEducation()
      migrated = true
    }
    const store = new DataStore('answers1010')
    await store.load()
    const result = task(store)
    await store.pending
    return result
  })
  queue = run.catch(() => {})
  return run
}
