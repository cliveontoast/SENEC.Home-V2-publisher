using Microsoft.Azure.Cosmos;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Moq;
using ReadRepository.Cosmos;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Cloud.Test
{
    [TestClass]
    [TestCategory("Offline")]
    public class FeedIteratorExtensionsTests
    {
        private static FeedIterator<int> Pages(params int[][] pages)
        {
            var remaining = new Queue<int[]>(pages);
            var iterator = new Mock<FeedIterator<int>>();
            iterator.Setup(a => a.HasMoreResults).Returns(() => remaining.Count > 0);
            iterator.Setup(a => a.ReadNextAsync(It.IsAny<CancellationToken>())).ReturnsAsync(() =>
            {
                var page = remaining.Dequeue();
                var response = new Mock<FeedResponse<int>>();
                response.Setup(a => a.GetEnumerator()).Returns(() => page.AsEnumerable().GetEnumerator());
                return response.Object;
            });
            return iterator.Object;
        }

        [TestMethod]
        public async Task ReadsASinglePage() =>
            CollectionAssert.AreEqual(new[] { 1, 2 }, await Pages(new[] { 1, 2 }).ReadAllPagesAsync());

        [TestMethod]
        public async Task ReadsEveryPageInOrder() =>
            CollectionAssert.AreEqual(new[] { 1, 2, 3, 4, 5 }, await Pages(new[] { 1, 2 }, new[] { 3, 4 }, new[] { 5 }).ReadAllPagesAsync());

        [TestMethod]
        public async Task CarriesOnPastAnEmptyPage() =>
            CollectionAssert.AreEqual(new[] { 1, 2 }, await Pages(new int[0], new[] { 1 }, new int[0], new[] { 2 }).ReadAllPagesAsync());

        [TestMethod]
        public async Task NoResultsGivesAnEmptyList() =>
            Assert.AreEqual(0, (await Pages(new int[0]).ReadAllPagesAsync()).Count);
    }
}
