// Decoración navideña: visible hasta el día de Reyes incluido (hora de Madrid).
const CHRISTMAS_END = new Date('2027-01-07T00:00:00+01:00')

export function isChristmasSeason(now = new Date()) {
  return now < CHRISTMAS_END
}
