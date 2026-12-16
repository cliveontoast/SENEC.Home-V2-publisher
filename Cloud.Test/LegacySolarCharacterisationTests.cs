using Domain.Commands;
using Entities;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Cloud.Test
{
    // Characterisation tests for the A1 legacy solar plan. They pin today's behaviour
    // and run without Cosmos DB. With no power movements, the handler falls back to the
    // home-level sources, which is what these tests exercise.
    [TestClass]
    [TestCategory("Offline")]
    public class LegacySolarCharacterisationTests
    {
        private static (TimeSpan, decimal?)[] FullDay(int slotWithUsage = -1, decimal? usage = null)
        {
            return Enumerable.Range(0, 288)
                .Select(i => (TimeSpan.FromMinutes(i * 5), i == slotWithUsage ? usage : 0m))
                .ToArray();
        }

        // Every source is a full day of readings. `usageFor` sets one source to a single
        // slot with usage; all others stay at zero.
        private static HomeConsumptionDaily Day(string? usageFor = null, decimal usage = 0m)
        {
            (TimeSpan, decimal?)[] For(string name) =>
                name == usageFor ? FullDay(slotWithUsage: 100, usage: usage) : FullDay();

            return new HomeConsumptionDaily(
                new DateTime(2022, 8, 1),
                new DayConsumptionSource(For("Consumption")),
                new DayConsumptionSource(For("Grid")),
                new DayConsumptionSource(For("Solar")),
                new DayConsumptionSource(For("Battery")),
                new DayConsumptionSource(For("BatteryCharge")),
                new DayConsumptionSource(For("SolarExported")));
        }

        private static Task<PowerPlanReadModel> Cost(HomeConsumptionDaily day)
        {
            return new A1LegacySolarPowerPlanCommandHandler().Handle(
                new A1LegacySolarPowerPlanCommand(day, null), CancellationToken.None);
        }

        [TestMethod]
        public async Task ZeroUsageFullDay_CostsOnlyTheDailySupplyCharge()
        {
            var result = await Cost(Day());
            Assert.AreEqual(1.08m, result.Dollars);
        }

        [TestMethod]
        public async Task SolarUsedAtHome_CostsNothing()
        {
            // SolarToHome2022 is 0: home solar is free, the 'lost earnings' are not charged.
            var result = await Cost(Day("Solar", 1000m));
            Assert.AreEqual(1.08m, result.Dollars);
        }

        [TestMethod]
        public async Task SolarExported_EarnsACreditAtTheFeedInRate()
        {
            // Readings are average watts per 5-minute slot: 1000 W for 5 minutes is 1/12 kWh,
            // credited at 7.135 c/kWh = 0.5946 cents. 107.7685 - 0.5946 = 107.1739 cents = $1.07.
            var result = await Cost(Day("SolarExported", 1000m));
            Assert.AreEqual(1.07m, result.Dollars);
        }

        [TestMethod]
        public async Task BatteryUsedAtHome_ChargesTheGridRate()
        {
            // 1000 W from the battery for 5 minutes (1/12 kWh) at the grid rate:
            // 107.7685 + 2.5050 = 110.2735 cents = $1.10.
            var result = await Cost(Day("Battery", 1000m));
            Assert.AreEqual(1.10m, result.Dollars);
        }
    }
}
