import { Answer, FieldPath } from '../shared/utils/types'
import { convert106To1010, convert1010To106 } from '../contentScript/utils/storage/DataStore'
import { SavedAnswer } from '../contentScript/utils/storage/DataStoreTypes'
import { withStore } from './store'

const isPath = (p: any): p is FieldPath =>
  !!p && ['section', 'fieldType', 'fieldName'].every((k) => typeof p[k] === 'string')

const checked = (a: Answer): Answer => {
  if (!a || !isPath(a.path) || a.answer === undefined) throw new Error('invalid answer')
  return a
}

export const handlers: Record<string, (data: any) => Promise<unknown>> = {
  addAnswer: async (a: Answer) => {
    const item = convert106To1010(checked(a))
    return withStore((s) => convert1010To106(s.add(item)))
  },
  updateAnswer: async (a: Answer) => {
    const item = convert106To1010(checked(a)) as SavedAnswer
    return withStore((s) => convert1010To106(s.update(item)))
  },
  getAnswer: async (path: FieldPath) => {
    if (!isPath(path)) throw new Error('invalid path')
    return withStore((s) => s.search(path).map(convert1010To106))
  },
  deleteAnswer: async (id: number) => {
    if (!Number.isInteger(id)) throw new Error('invalid id')
    return withStore((s) => s.delete(id))
  },
}
