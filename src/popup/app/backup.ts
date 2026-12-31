export const KEY = 'answers1010'

/** Returns the data ready to store, or throws if the file isn't a valid backup. */
export function parseBackup(text: string) {
  const data = JSON.parse(text)?.[KEY]
  const valid =
    Array.isArray(data?.store) &&
    Number.isInteger(data.autoIncrement) &&
    data.store.every(
      (entry: any) =>
        Array.isArray(entry) &&
        Number.isInteger(entry[0]) &&
        entry[1]?.id === entry[0] &&
        entry[0] < data.autoIncrement &&
        ['section', 'fieldType', 'fieldName'].every((k) => typeof entry[1][k] === 'string')
    )
  if (!valid) throw new Error('Not a WorkdayAutoFill backup file')
  return { [KEY]: data }
}
