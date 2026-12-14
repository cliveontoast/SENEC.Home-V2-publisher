using Client.WebApp.Controllers;
using Domain.Commands;
using Entities;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Moq;
using NuanceWebApp.Controllers;
using NuanceWebApp.Dto;
using Shared;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Cloud.Test
{
    // Characterisation tests for the Cloud.WebApp API controllers. IMediator is mocked, so
    // no Cosmos DB is needed. They pin today's behaviour, including the error handling:
    // every controller turns any exception into a 500 Problem whose detail is the message
    // followed by the stack trace.
    [TestClass]
    [TestCategory("Offline")]
    public class ControllerCharacterisationTests
    {
        private const string Boom = "cosmos is down";
        private static readonly Serilog.ILogger Logger = Mock.Of<Serilog.ILogger>();

        private static Mock<IMediator> Failing<TRequest, TResponse>() where TRequest : IRequest<TResponse>
        {
            var mediator = new Mock<IMediator>();
            mediator.Setup(m => m.Send<TResponse>(It.IsAny<TRequest>(), It.IsAny<CancellationToken>()))
                .ThrowsAsync(new InvalidOperationException(Boom));
            return mediator;
        }

        private static void AssertProblem(IActionResult result, string messageStart)
        {
            var objectResult = result as ObjectResult;
            Assert.IsNotNull(objectResult, "expected an ObjectResult");
            Assert.AreEqual(500, objectResult!.StatusCode);
            var problem = objectResult.Value as ProblemDetails;
            Assert.IsNotNull(problem, "expected ProblemDetails");
            StringAssert.StartsWith(problem!.Detail, messageStart + Environment.NewLine);
        }

        // ---- simple date controllers: failure in the query handler becomes a 500 ----

        [TestMethod]
        public async Task EnergySummary_HandlerFailure_IsAProblem()
        {
            var c = new EnergySummaryController(Logger, Failing<DailyEnergySummaryCommand, EnergySummaryDaily>().Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public async Task EnergySummary_UnparseableDate_IsAProblem_AndNoQueryIsSent()
        {
            var mediator = new Mock<IMediator>(MockBehavior.Strict);
            var c = new EnergySummaryController(Logger, mediator.Object);
            var result = await c.Get("not a date");
            Assert.AreEqual(500, ((ObjectResult)result).StatusCode);
        }

        [TestMethod]
        public async Task EquipmentStateSummary_HandlerFailure_IsAProblem()
        {
            var c = new EquipmentStatesSummaryController(Logger, Failing<DailyEquipmentStatesSummaryCommand, EquipmentStatesSummaryDaily>().Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public async Task TemperatureSummary_HandlerFailure_IsAProblem()
        {
            var c = new TemperatureSummaryController(Logger, Failing<DailyTemperatureSummaryCommand, TemperatureInverterSummaryDaily>().Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public async Task VoltageMoment_HandlerFailure_IsAProblem()
        {
            var c = new VoltageMomentController(Logger, Failing<DailyVoltageMomentCommand, VoltageMomentDaily>().Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public async Task VoltageSummary_HandlerFailure_IsAProblem()
        {
            var c = new VoltageSummaryController(Logger, Failing<DailyVoltageSummaryCommand, VoltageSummaryDaily>().Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public async Task DailyPowerMovement_HandlerFailure_IsAProblem()
        {
            var c = new DailyPowerMovementController(Logger, Failing<DailyPowerMovementCommand, PowerMovementDaily>().Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public async Task Publisher_HandlerFailure_IsAProblem()
        {
            var c = new PublisherController(Logger, Failing<PublishersCommand, IEnumerable<Repository.Model.PublisherReadModel>>().Object);
            AssertProblem(await c.Get(), Boom);
        }

        // ---- TimeController ----

        [TestMethod]
        public void Time_ReturnsNowInTheEquipmentTimeZone()
        {
            var clock = Mock.Of<ITimeProvider>(t => t.Now == new DateTimeOffset(2022, 8, 1, 0, 0, 0, TimeSpan.Zero));
            var c = new TimeController(Logger, clock, new ZoneProvider("Australia/Perth"), Mock.Of<IMediator>());

            var value = (DateTimeOffset)((OkObjectResult)c.Get("ignored")).Value!;

            Assert.AreEqual(new DateTimeOffset(2022, 8, 1, 8, 0, 0, TimeSpan.FromHours(8)), value);
            Assert.AreEqual(TimeSpan.FromHours(8), value.Offset);
        }

        // ---- DailyHomeConsumptionController ----

        private static DayConsumptionSource ZeroDay() => new DayConsumptionSource(
            Enumerable.Range(0, 288).Select(i => (TimeSpan.FromMinutes(i * 5), (decimal?)0m)).ToArray());

        private static HomeConsumptionDaily Home() => new HomeConsumptionDaily(
            new DateTime(2022, 8, 1), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay());

        private static PowerMovementDaily Power() => new PowerMovementDaily(
            new DateTime(2022, 8, 1), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay(), ZeroDay());

        // A mediator that serves the given home/power data and runs the real plan handlers.
        private static Mock<IMediator> HomeMediator(Func<Task<HomeConsumptionDaily>> home, Func<Task<PowerMovementDaily>> power)
        {
            var m = new Mock<IMediator>();
            m.Setup(x => x.Send<HomeConsumptionDaily>(It.IsAny<DailyHomeConsumptionCommand>(), It.IsAny<CancellationToken>())).Returns(home);
            m.Setup(x => x.Send<PowerMovementDaily>(It.IsAny<DailyPowerMovementCommand>(), It.IsAny<CancellationToken>())).Returns(power);
            m.Setup(x => x.Send<PowerPlanReadModel>(It.IsAny<A1PowerPlanCommand>(), It.IsAny<CancellationToken>()))
                .Returns((IRequest<PowerPlanReadModel> r, CancellationToken t) => new A1PowerPlanCommandHandler().Handle((A1PowerPlanCommand)r, t));
            m.Setup(x => x.Send<PowerPlanReadModel>(It.IsAny<A1LegacySolarPowerPlanCommand>(), It.IsAny<CancellationToken>()))
                .Returns((IRequest<PowerPlanReadModel> r, CancellationToken t) => new A1LegacySolarPowerPlanCommandHandler().Handle((A1LegacySolarPowerPlanCommand)r, t));
            m.Setup(x => x.Send<PowerPlanReadModel>(It.IsAny<A1LegacySolarWithBatteryPowerPlanCommand>(), It.IsAny<CancellationToken>()))
                .Returns((IRequest<PowerPlanReadModel> r, CancellationToken t) => new A1LegacySolarWithBatteryPowerPlanCommandHandler().Handle((A1LegacySolarWithBatteryPowerPlanCommand)r, t));
            m.Setup(x => x.Send<PowerPlanReadModel>(It.IsAny<MiddaySaverSolarWithBatteryPowerPlanCommand>(), It.IsAny<CancellationToken>()))
                .Returns((IRequest<PowerPlanReadModel> r, CancellationToken t) => new MiddaySaverSolarWithBatteryPowerPlanCommandHandler().Handle((MiddaySaverSolarWithBatteryPowerPlanCommand)r, t));
            return m;
        }

        [TestMethod]
        public async Task HomeConsumption_ReturnsTheDayAndThreeMoneyPlans()
        {
            var c = new DailyHomeConsumptionController(Logger, HomeMediator(() => Task.FromResult(Home()), () => Task.FromResult(Power())).Object);

            var dto = (DailyHomeConsumptionDto)((OkObjectResult)await c.Get("2022-08-01")).Value!;

            Assert.AreEqual(new DateTimeOffset(2022, 8, 1, 0, 0, 0, TimeSpan.Zero).ToUnixTimeMilliseconds(), dto.Date);
            Assert.AreEqual("Grid to Home", dto.FromGrid.Label);
            Assert.AreEqual(288, dto.ToHome.Data.Count());
            // A1LegacySolarWithBattery is computed but not shown ("Solar+Battery" is commented out).
            CollectionAssert.AreEqual(new[] { "A1", "Solar", "and Battery" }, dto.MoneyPlans.Select(p => p.Name).ToArray());
            CollectionAssert.AreEqual(new[] { 1.08m, 1.08m, 1.20m }, dto.MoneyPlans.Select(p => p.Cost).ToArray());
        }

        [TestMethod]
        public async Task HomeConsumption_HomeQueryFailure_IsAProblem()
        {
            var c = new DailyHomeConsumptionController(Logger, HomeMediator(
                () => Task.FromException<HomeConsumptionDaily>(new InvalidOperationException(Boom)),
                () => Task.FromResult(Power())).Object);
            Assert.AreEqual(500, ((ObjectResult)await c.Get("2022-08-01")).StatusCode);
        }

        [TestMethod]
        [TestCategory("SuspectedBug")]
        public async Task HomeConsumption_PowerMovementFailure_IsAProblem_NotAHomeOnlyResponse()
        {
            // SUSPECTED BUG: the code has a fallback (home-only DTO, no power movements) for when
            // the power movement query fails, but `await Task.WhenAll(home, powerFlow)` rethrows
            // first, so the whole request returns 500 instead.
            var c = new DailyHomeConsumptionController(Logger, HomeMediator(
                () => Task.FromResult(Home()),
                () => Task.FromException<PowerMovementDaily>(new InvalidOperationException(Boom))).Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        [TestCategory("SuspectedBug")]
        public async Task HomeConsumption_PlanFailure_IsAProblem_NotAMinusOneCost()
        {
            // SUSPECTED BUG: a failed plan is meant to show a cost of -1, but
            // `await Task.WhenAll(a1, ...)` rethrows first, so the whole request returns 500.
            var mediator = HomeMediator(() => Task.FromResult(Home()), () => Task.FromResult(Power()));
            mediator.Setup(x => x.Send<PowerPlanReadModel>(It.IsAny<A1PowerPlanCommand>(), It.IsAny<CancellationToken>()))
                .ThrowsAsync(new InvalidOperationException(Boom));
            var c = new DailyHomeConsumptionController(Logger, mediator.Object);
            AssertProblem(await c.Get("2022-08-01"), Boom);
        }

        [TestMethod]
        public void HomeConsumption_Today_IsThePerthDate()
        {
            var c = new DailyHomeConsumptionController(Logger, Mock.Of<IMediator>());
            var value = (DateTime)((OkObjectResult)c.Today()).Value!;
            Assert.AreEqual(DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(8)).Date, value);
        }
    }
}
