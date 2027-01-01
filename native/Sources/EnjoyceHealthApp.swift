import SwiftUI

@main
struct EnjoyceHealthApp: App {
    var body: some Scene {
        WindowGroup { HealthView() }
    }
}

private struct HealthView: View {
    @Environment(\.scenePhase) private var phase
    @State private var reader = HealthReader()
    @State private var snapshot: Snapshot?
    @State private var reading = false
    @State private var failed = false

    private var message: String {
        if !reader.available { return "Health data is unavailable on this device." }
        if reading { return "Reading the numbers you’ve shared…" }
        if failed { return "Couldn’t open Health. Unlock your iPhone and try again." }
        if snapshot == nil { return "Choose what to share. Readings stay on this iPhone." }
        return "A dash means no reading was available. Check data or sharing in Health."
    }

    private var status: String {
        guard let at = snapshot?.at else { return "Today" }
        let day = Calendar.current.isDateInToday(at) ? "Today" : at.formatted(date: .abbreviated, time: .omitted)
        return day + " · " + at.formatted(date: .omitted, time: .shortened)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Label("Enjoyce", systemImage: "leaf.fill")
                    .font(.headline).foregroundStyle(.teal)
                Text("My numbers").font(.largeTitle.bold())
                Text(status).font(.headline)
                VStack(spacing: 0) {
                    row("figure.walk", .teal, "Steps", number(snapshot?.steps))
                    Divider()
                    row("moon.stars.fill", .indigo, "Time asleep",
                        snapshot?.minutesAsleep.map { "\($0 / 60) h \($0 % 60) min" },
                        "From 6 pm the night before, up to noon")
                    Divider()
                    row("heart.fill", .pink, "Resting heart rate", number(snapshot?.restingBPM?.value, " bpm"))
                    Divider()
                    row("flame.fill", .orange, "Active energy", number(snapshot?.activeKcal, " kcal"))
                }.panel()
                Text("Latest measurements").font(.headline).padding(.top, 4)
                VStack(spacing: 0) {
                    row("scalemass.fill", .blue, "Weight", number(snapshot?.weightKg?.value, " kg", 1),
                        date(snapshot?.weightKg))
                    Divider()
                    row("ruler", .teal, "Height", number(snapshot?.heightCm?.value, " cm", 1),
                        date(snapshot?.heightCm))
                    Divider()
                    row("percent", .indigo, "Body fat",
                        snapshot?.bodyFatFraction?.value.formatted(.percent.precision(.fractionLength(0...1))),
                        date(snapshot?.bodyFatFraction))
                }.panel()
            }
            .padding(20)
            .privacySensitive()
            .redacted(reason: phase == .active ? [] : .privacy)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 10) {
                Text(message).font(.footnote).foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Button {
                    reading = true
                    failed = false
                    Task {
                        defer { reading = false }
                        do { snapshot = try await reader.read() }
                        catch { snapshot = nil; failed = true }
                    }
                } label: {
                    Label(snapshot == nil ? "Read Apple Health" : "Refresh numbers",
                          systemImage: snapshot == nil ? "heart.text.square.fill" : "arrow.clockwise")
                        .font(.headline).frame(maxWidth: .infinity).padding(.vertical, 6)
                }
                .buttonStyle(.borderedProminent)
                .tint(Color(red: 0.04, green: 0.38, blue: 0.34))
                .disabled(reading || !reader.available)
            }
            .padding(.horizontal, 20).padding(.vertical, 12)
            .background(.regularMaterial)
        }
    }

    private func number(_ value: Double?, _ unit: String = "", _ precision: Int = 0) -> String? {
        value.map { $0.formatted(.number.precision(.fractionLength(0...precision))) + unit }
    }

    private func date(_ value: Reading?) -> String? {
        value?.date.formatted(date: .abbreviated, time: .omitted)
    }

    private func row(_ icon: String, _ color: Color, _ title: String,
                     _ value: String?, _ note: String? = nil) -> some View {
        let titleView = Text(title).fixedSize(horizontal: true, vertical: true)
        let valueView = Text(value ?? "—").fontWeight(.semibold).monospacedDigit()
        return HStack(spacing: 12) {
            Image(systemName: icon).foregroundStyle(color).frame(width: 24)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 4) {
                ViewThatFits(in: .horizontal) {
                    HStack { titleView; Spacer(); valueView.fixedSize() }
                    VStack(alignment: .leading) { Text(title); valueView }
                }
                if let note { Text(note).font(.caption).foregroundStyle(.secondary) }
            }.frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, 13)
        .accessibilityElement(children: .combine)
    }
}

private extension View {
    func panel() -> some View {
        padding(.horizontal, 16)
            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18))
    }
}
