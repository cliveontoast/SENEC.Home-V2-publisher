using Microsoft.Azure.Cosmos;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace ReadRepository.Cosmos
{
    public static class FeedIteratorExtensions
    {
        /// <summary>
        /// Reads every page of a query. Cosmos DB decides how much goes in each page, and a page
        /// can be short, or even empty, while there are still more results to come.
        /// </summary>
        public static async Task<List<T>> ReadAllPagesAsync<T>(this FeedIterator<T> iterator, CancellationToken cancellationToken = default)
        {
            var results = new List<T>();
            while (iterator.HasMoreResults)
            {
                results.AddRange(await iterator.ReadNextAsync(cancellationToken));
            }
            return results;
        }
    }
}
