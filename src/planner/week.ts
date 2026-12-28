export function shift(date: Date, days: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function monday(date: Date) {
  return shift(date, -((date.getDay() + 6) % 7))
}
