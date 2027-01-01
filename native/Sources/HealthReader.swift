import Foundation
import HealthKit

struct Reading {
    let value: Double
    let date: Date
}

struct Snapshot {
    let at: Date
    var steps: Double?
    var minutesAsleep: Int?
    var restingBPM: Reading?
    var activeKcal: Double?
    var weightKg: Reading?
    var heightCm: Reading?
    var bodyFatFraction: Reading?
}

final class HealthReader {
    private let store = HKHealthStore()
    private let steps = HKQuantityType(.stepCount)
    private let sleep = HKCategoryType(.sleepAnalysis)
    private let pulse = HKQuantityType(.restingHeartRate)
    private let energy = HKQuantityType(.activeEnergyBurned)
    private let weight = HKQuantityType(.bodyMass)
    private let height = HKQuantityType(.height)
    private let fat = HKQuantityType(.bodyFatPercentage)

    var available: Bool { HKHealthStore.isHealthDataAvailable() }

    func read() async throws -> Snapshot {
        let types: Set<HKObjectType> = [steps, sleep, pulse, energy, weight, height, fat]
        try await store.requestAuthorization(toShare: [], read: types)

        // Authorization completion does not tell us which individual reads were granted.
        let now = Date()
        let calendar = Calendar.current
        let today = HKQuery.predicateForSamples(withStart: calendar.startOfDay(for: now),
                                                end: now, options: .strictStartDate)
        let history = HKQuery.predicateForSamples(withStart: nil, end: now, options: .strictEndDate)
        var result = Snapshot(at: now)
        result.steps = await sum(steps, .count(), today)
        result.activeKcal = await sum(energy, .kilocalorie(), today)
        result.restingBPM = await latest(pulse, HKUnit.count().unitDivided(by: .minute()), today)
        result.minutesAsleep = await asleep(now, calendar)
        result.weightKg = await latest(weight, .gramUnit(with: .kilo), history)
        result.heightCm = await latest(height, .meterUnit(with: .centi), history)
        result.bodyFatFraction = await latest(fat, .percent(), history)
        return result
    }

    private func sum(_ type: HKQuantityType, _ unit: HKUnit, _ period: NSPredicate) async -> Double? {
        let query = HKStatisticsQueryDescriptor(
            predicate: .quantitySample(type: type, predicate: period), options: .cumulativeSum)
        guard let stats = try? await query.result(for: store) else { return nil }
        return stats.sumQuantity()?.doubleValue(for: unit)
    }

    private func latest(_ type: HKQuantityType, _ unit: HKUnit, _ period: NSPredicate) async -> Reading? {
        let query = HKSampleQueryDescriptor(
            predicates: [.quantitySample(type: type, predicate: period)],
            sortDescriptors: [SortDescriptor(\HKQuantitySample.startDate, order: .reverse)], limit: 1)
        guard let samples = try? await query.result(for: store), let sample = samples.first else { return nil }
        return Reading(value: sample.quantity.doubleValue(for: unit), date: sample.startDate)
    }

    private func asleep(_ now: Date, _ calendar: Calendar) async -> Int? {
        guard let night = Night.window(endingAt: now, calendar: calendar) else { return nil }
        let period = HKQuery.predicateForSamples(withStart: night.start, end: night.end, options: [])
        let query = HKSampleQueryDescriptor(
            predicates: [.categorySample(type: sleep, predicate: period)], sortDescriptors: [])
        guard let samples = try? await query.result(for: store) else { return nil }
        let asleep: [HKCategoryValueSleepAnalysis] = [.asleepUnspecified, .asleepCore, .asleepDeep, .asleepREM]
        let intervals = samples.compactMap { sample -> DateInterval? in
            guard asleep.contains(where: { $0.rawValue == sample.value }), sample.endDate > sample.startDate
            else { return nil }
            return DateInterval(start: sample.startDate, end: sample.endDate)
        }
        return Night.minutes(intervals, in: night)
    }
}
