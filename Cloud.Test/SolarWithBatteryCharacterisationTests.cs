using Domain.Commands;
using Entities;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Cloud.Test
{
    // Characterisation tests for the two "with battery" plans: Midday Saver and A1 legacy
    // solar with battery. They pin what the code does TODAY and run without Cosmos DB.
    // Every energy charge goes through A1PowerPlanCommandHandler.GetCents, so 1 kWh in one
    // five-minute slot costs rate / 12 cents (the suspected /60 bug flagged in
    // PowerPlanCharacterisationTests), not the full c/kWh rate.
    [TestClass]
    [TestCategory("Offline")]
    public class SolarWithBatteryCharacterisationTests
    {
        private static readonly DateTime PlanDay = new DateTime(2022, 8, 1);

        // Slot index of a time of day (5-minute slots).
        private static int Slot(int hour, int minute = 0) => (hour * 60 + minute) / 5;

        private static DayConsumptionSource Source(int slots = 288, int slotWithUsage = -1, decimal usage = 0m)
        {
            return new DayConsumptionSource(Enumerable.Range(0, slots)
                .Select(i => (TimeSpan.FromMinutes(i * 5), (decimal?)(i == slotWithUsage ? usage : 0m)))
                .ToArray());
        }

        private static HomeConsumptionDaily Home(DateTime date, string? usageFor = null, int slot = 100, decimal usage = 1000m, int gridSlots = 288)
        {
            DayConsumptionSource For(string name, int slots = 288) =>
                name == usageFor ? Source(slots, slot, usage) : Source(slots);

            return new HomeConsumptionDaily(
                date,
                For("Consumption"),
                For("Grid", gridSlots),
                For("Solar"),
                For("Battery"),
                For("BatteryCharge"),
                For("SolarExported"));
        }

        private static PowerMovementDaily Power(string? usageFor = null, int slot = 100, decimal usage = 1000m)
        {
            DayConsumptionSource For(string name) => name == usageFor ? Source(slotWithUsage: slot, usage: usage) : Source();

            return new PowerMovementDaily(
                PlanDay,
                For("Consumption"),
                For("SolarToHome"),
                For("SolarToBattery"),
                For("SolarToGrid"),
                For("GridToBattery"),
                For("GridToHome"),
                For("BatteryToHome"),
                For("BatteryToGrid"));
        }

        private static async Task<decimal> MiddaySaver(HomeConsumptionDaily home, PowerMovementDaily? power = null)
        {
            var result = await new MiddaySaverSolarWithBatteryPowerPlanCommandHandler().Handle(
                new MiddaySaverSolarWithBatteryPowerPlanCommand(home, power), CancellationToken.None);
            return result.Dollars;
        }

        private static async Task<decimal> LegacyWithBattery(HomeConsumptionDaily home, PowerMovementDaily? power = null)
        {
            var result = await new A1LegacySolarWithBatteryPowerPlanCommandHandler().Handle(
                new A1LegacySolarWithBatteryPowerPlanCommand(home, power), CancellationToken.None);
            return result.Dollars;
        }

        // ---- Midday Saver (supply 120 c/day; off-peak 22, super off-peak 8 (9am-3pm), peak 50 (3pm-9pm)) ----

        [TestMethod]
        public async Task MiddaySaver_ZeroUsageFullDay_CostsOnlyTheSupplyCharge()
        {
            Assert.AreEqual(1.20m, await MiddaySaver(Home(PlanDay)));
        }

        [TestMethod]
        public async Task MiddaySaver_DateBeforePlanStart_IsNotCharged()
        {
            Assert.AreEqual(0m, await MiddaySaver(Home(new DateTime(2022, 6, 30))));
        }

        [TestMethod]
        [TestCategory("SuspectedBug")]
        public async Task MiddaySaver_GridToHome_IsChargedByTimeOfDay()
        {
            // 1 kWh at 08:20 (off-peak 22): 120 + 22/12 = 121.83 c -> $1.22
            Assert.AreEqual(1.22m, await MiddaySaver(Home(PlanDay, "Grid", Slot(8, 20))));
            // 1 kWh at 10:00 (super off-peak 8): 120 + 8/12 = 120.67 c -> $1.21
            Assert.AreEqual(1.21m, await MiddaySaver(Home(PlanDay, "Grid", Slot(10))));
            // 1 kWh at 16:00 (peak 50): 120 + 50/12 = 124.17 c -> $1.24
            Assert.AreEqual(1.24m, await MiddaySaver(Home(PlanDay, "Grid", Slot(16))));
            // 1 kWh at 21:00 (back to off-peak 22): $1.22
            Assert.AreEqual(1.22m, await MiddaySaver(Home(PlanDay, "Grid", Slot(21))));
        }

        [TestMethod]
        public async Task MiddaySaver_SolarExported_EarnsAFeedInCredit()
        {
            // 120 - 7.135/12 = 119.41 c -> $1.19
            Assert.AreEqual(1.19m, await MiddaySaver(Home(PlanDay, "SolarExported")));
        }

        [TestMethod]
        public async Task MiddaySaver_SolarAndBatteryUsedAtHome_AreFree()
        {
            Assert.AreEqual(1.20m, await MiddaySaver(Home(PlanDay, "Solar")));
            Assert.AreEqual(1.20m, await MiddaySaver(Home(PlanDay, "Battery")));
            Assert.AreEqual(1.20m, await MiddaySaver(Home(PlanDay, "BatteryCharge")));
        }

        [TestMethod]
        public async Task MiddaySaver_ConsumptionAlone_IsNotCharged()
        {
            // Only grid, battery and solar flows are priced; total home consumption is ignored.
            Assert.AreEqual(1.20m, await MiddaySaver(Home(PlanDay, "Consumption")));
        }

        [TestMethod]
        [TestCategory("SuspectedBug")]
        public async Task MiddaySaver_SupplyCharge_IsProRataToTheGridReadingsPresent()
        {
            // SUSPECTED BUG: the daily supply charge is spread over the grid readings, so a day
            // with only half its readings (144 of 288 slots) is charged half the supply charge.
            Assert.AreEqual(0.60m, await MiddaySaver(Home(PlanDay, gridSlots: 144)));
        }

        [TestMethod]
        public async Task MiddaySaver_PowerMovements_TakePrecedenceOverHomeSources()
        {
            // Home grid usage is ignored when power movements are given.
            Assert.AreEqual(1.20m, await MiddaySaver(Home(PlanDay, "Grid", Slot(16)), Power()));
            // Grid to battery at peak: 120 + 50/12 -> $1.24
            Assert.AreEqual(1.24m, await MiddaySaver(Home(PlanDay), Power("GridToBattery", Slot(16))));
            // Battery to grid earns the feed-in rate: $1.19
            Assert.AreEqual(1.19m, await MiddaySaver(Home(PlanDay), Power("BatteryToGrid")));
            // Grid to home at super off-peak: $1.21
            Assert.AreEqual(1.21m, await MiddaySaver(Home(PlanDay), Power("GridToHome", Slot(10))));
        }

        // ---- A1 legacy solar with battery (supply 107.7685 c/day, flat 30.0605 c/kWh) ----

        [TestMethod]
        public async Task LegacyWithBattery_ZeroUsageFullDay_CostsOnlyTheSupplyCharge()
        {
            Assert.AreEqual(1.08m, await LegacyWithBattery(Home(PlanDay)));
        }

        [TestMethod]
        public async Task LegacyWithBattery_DateBeforePlanStart_IsNotCharged()
        {
            Assert.AreEqual(0m, await LegacyWithBattery(Home(new DateTime(2022, 6, 30))));
        }

        [TestMethod]
        [TestCategory("SuspectedBug")]
        public async Task LegacyWithBattery_GridToHome_IsAFlatRate()
        {
            // 107.7685 + 30.0605/12 = 110.27 c -> $1.10 at any time of day
            Assert.AreEqual(1.10m, await LegacyWithBattery(Home(PlanDay, "Grid", Slot(3))));
            Assert.AreEqual(1.10m, await LegacyWithBattery(Home(PlanDay, "Grid", Slot(17))));
        }

        [TestMethod]
        public async Task LegacyWithBattery_SolarExported_EarnsAFeedInCredit()
        {
            // 107.7685 - 7.135/12 = 107.17 c -> $1.07
            Assert.AreEqual(1.07m, await LegacyWithBattery(Home(PlanDay, "SolarExported")));
        }

        [TestMethod]
        public async Task LegacyWithBattery_BatteryUsedAtHome_IsFree()
        {
            // Unlike A1LegacySolarPowerPlanCommandHandler, battery-to-home costs nothing here.
            Assert.AreEqual(1.08m, await LegacyWithBattery(Home(PlanDay, "Battery")));
        }

        [TestMethod]
        public async Task LegacyWithBattery_PowerMovements_GridToBatteryAndBatteryToGrid()
        {
            Assert.AreEqual(1.10m, await LegacyWithBattery(Home(PlanDay), Power("GridToBattery")));
            Assert.AreEqual(1.07m, await LegacyWithBattery(Home(PlanDay), Power("BatteryToGrid")));
        }
    }
}
