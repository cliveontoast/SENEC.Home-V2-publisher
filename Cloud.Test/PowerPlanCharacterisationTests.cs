using Domain.Commands;
using Entities;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Cloud.Test
{
    // Characterisation tests for the A1 power plan cost handler.
    // They pin what the code does TODAY, and they run without Cosmos DB.
    [TestClass]
    [TestCategory("Offline")]
    public class PowerPlanCharacterisationTests
    {
        // 288 five-minute slots cover a whole day.
        private static (TimeSpan, decimal?)[] FullDay(decimal? wattHours = 0m, int slotWithUsage = -1, decimal? usage = null)
        {
            return Enumerable.Range(0, 288)
                .Select(i => (TimeSpan.FromMinutes(i * 5), i == slotWithUsage ? usage : wattHours))
                .ToArray();
        }

        private static HomeConsumptionDaily Day(DateTime date, (TimeSpan, decimal?)[] consumption)
        {
            return new HomeConsumptionDaily(
                date,
                new DayConsumptionSource(consumption),
                grid: null!,
                solarConsumption: null!,
                batteryConsumption: null!,
                batteryCharge: null!,
                solarExported: null!);
        }

        private static Task<PowerPlanReadModel> Cost(HomeConsumptionDaily day)
        {
            return new A1PowerPlanCommandHandler().Handle(new A1PowerPlanCommand(day, null), CancellationToken.None);
        }

        [TestMethod]
        public async Task ZeroUsageFullDay_CostsOnlyTheDailySupplyCharge()
        {
            // 107.7685 cents supply charge per day = $1.077685, which rounds to $1.08.
            var result = await Cost(Day(new DateTime(2022, 8, 1), FullDay()));
            Assert.AreEqual(1.08m, result.Dollars);
        }

        [TestMethod]
        public async Task DateBeforePlanStart_IsNotCharged()
        {
            var result = await Cost(Day(new DateTime(2022, 6, 30), FullDay()));
            Assert.AreEqual(0m, result.Dollars);
        }

        [TestMethod]
        public async Task PlanStartDate_IsIncluded()
        {
            var result = await Cost(Day(new DateTime(2022, 7, 1), FullDay()));
            Assert.AreEqual(1.08m, result.Dollars);
        }

        [TestMethod]
        public async Task NullAndNegativeReadings_AreTreatedAsZero()
        {
            var consumption = FullDay(wattHours: null);
            consumption[10] = (consumption[10].Item1, -500m);
            var result = await Cost(Day(new DateTime(2022, 8, 1), consumption));
            Assert.AreEqual(1.08m, result.Dollars);
        }

        [TestMethod]
        public async Task OneKilowattHourInOneSlot_CostsTheTariff()
        {
            // 1 kWh at 30.0605 c/kWh on top of the 107.7685 c daily supply charge:
            // 137.829 cents = $1.38.
            var consumption = FullDay(slotWithUsage: 100, usage: 1000m);
            var result = await Cost(Day(new DateTime(2022, 8, 1), consumption));
            Assert.AreEqual(1.38m, result.Dollars);
        }
    }
}
