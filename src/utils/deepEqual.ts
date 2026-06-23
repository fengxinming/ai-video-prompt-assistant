export function deepEqual(a: any, b: any): boolean {
  if (a === b) return true
  
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false
  }
  
  const aArray = Array.isArray(a)
  const bArray = Array.isArray(b)
  
  if (aArray !== bArray) return false
  
  const aKeys = Object.keys(a)
  const bKeys = Object.keys(b)
  
  if (aKeys.length !== bKeys.length) return false
  
  for (const key of aKeys) {
    if (!bKeys.includes(key)) return false
    if (!deepEqual(a[key], b[key])) return false
  }
  
  return true
}
