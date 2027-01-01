import Foundation

enum Night {
    // Label nights by the day they end. Use local calendar boundaries even when the clocks change.
    static func window(endingAt now: Date, calendar: Calendar) -> DateInterval? {
        let today = calendar.startOfDay(for: now)
        guard let yesterday = calendar.date(byAdding: .day, value: -1, to: today),
              let start = calendar.date(bySettingHour: 18, minute: 0, second: 0, of: yesterday),
              let noon = calendar.date(bySettingHour: 12, minute: 0, second: 0, of: today)
        else { return nil }
        return DateInterval(start: start, end: min(now, noon))
    }

    // Count elapsed time once, even if a band and a watch both report it.
    static func minutes(_ intervals: [DateInterval], in window: DateInterval) -> Int? {
        var end = window.start
        var total: TimeInterval = 0
        for interval in intervals.sorted(by: { $0.start < $1.start }) {
            let a = max(end, interval.start)
            let b = min(window.end, interval.end)
            guard b > a else { continue }
            total += b.timeIntervalSince(a)
            end = b
        }
        return total > 0 ? Int((total / 60).rounded()) : nil
    }
}
