using Autofac;
using Microsoft.Azure.Cosmos;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using ReadRepository.Cosmos;
using Repository;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace Cloud.Test
{
    // Cosmos DB decides how many documents go in a page, and may return a day in several.
    // These force small pages against the real database (read only) to prove that every
    // repository returns the whole day, not only the first page.
    [TestClass]
    [TestCategory("Integration")]
    public class MultiPageReadIntegrationTests
    {
        private const int PageSize = 100;
        private const int SlotsPerDay = 24 * 12;
        // A complete day: 288 documents of each kind.
        private static readonly DateTime CompleteDay = new DateTime(2022, 01, 15);

        private ILifetimeScope _scope = null!;
        private IReadContext _smallPages = null!;

        [TestInitialize]
        public void Init()
        {
            _scope = TestSetup.GetContainerBuilder().Build().BeginLifetimeScope();
            var configuration = _scope.Resolve<ILocalContextConfiguration>();
            _smallPages = new SmallPageReadContext(_scope.Resolve<CosmosClient>()
                .GetContainer(configuration.DatabaseName, configuration.DefaultContainer));
        }

        [TestCleanup]
        public void Cleanup() => _scope.Dispose();

        [TestMethod]
        public async Task Energy() => Assert.AreEqual(SlotsPerDay,
            (await new EnergySummaryDocumentReadRepository(_smallPages).Fetch(CompleteDay)).Count());

        [TestMethod]
        public async Task PowerMovements() => Assert.AreEqual(SlotsPerDay,
            (await new EnergySummaryDocumentReadRepository(_smallPages).FetchPowerMovements(CompleteDay)).Count());

        [TestMethod]
        public async Task Voltage() => Assert.AreEqual(SlotsPerDay,
            (await new VoltageSummaryDocumentReadRepository(_smallPages).Fetch(CompleteDay)).Count());

        [TestMethod]
        public async Task Temperature() => Assert.AreEqual(SlotsPerDay,
            (await new BatteryInverterTemperatureSummaryDocumentReadRepository(_smallPages).Fetch(CompleteDay)).Count());

        [TestMethod]
        public async Task EquipmentStates() => Assert.AreEqual(SlotsPerDay,
            (await new EquipmentStatesSummaryDocumentReadRepository(_smallPages).Fetch(CompleteDay)).Count());

        private class SmallPageReadContext : IReadContext
        {
            private readonly Container _container;

            public SmallPageReadContext(Container container) => _container = container;

            public IOrderedQueryable<T> GetQueryable<T>() => _container.GetItemLinqQueryable<T>(
                requestOptions: new QueryRequestOptions { MaxItemCount = PageSize });
        }
    }
}
