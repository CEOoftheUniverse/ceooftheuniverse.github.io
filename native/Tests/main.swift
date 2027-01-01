import Foundation

// Runs as a small command-line program on the macOS runner without a Health store.
var calendar = Calendar(identifier: .gregorian)
calendar.timeZone = TimeZone(identifier: "America/New_York")!

func date(_ month: Int, _ day: Int, _ hour: Int) -> Date {
    calendar.date(from: DateComponents(year: 2024, month: month, day: day, hour: hour))!
}

for (month, day, hours) in [(3, 10, 17), (11, 3, 19), (12, 2, 18)] {
    let window = Night.window(endingAt: date(month, day, 16), calendar: calendar)!
    precondition(window.start == date(month, day - 1, 18))
    precondition(window.end == date(month, day, 12))
    precondition(window.duration == Double(hours) * 3600)
}
let morning = Night.window(endingAt: date(12, 2, 8), calendar: calendar)!
let previous = DateInterval(start: date(12, 1, 14), end: date(12, 1, 19))
let night = DateInterval(start: date(12, 1, 23), end: date(12, 2, 6))
let overlap = DateInterval(start: date(12, 2, 4), end: date(12, 2, 10))
let outside = DateInterval(start: date(12, 2, 11), end: date(12, 2, 12))
precondition(Night.minutes([overlap, previous, night, night, outside], in: morning) == 600)
precondition(Night.minutes([outside], in: morning) == nil)
precondition(Night.minutes([], in: morning) == nil)
print("Night boundaries, elapsed time, clipping and overlaps passed.")
