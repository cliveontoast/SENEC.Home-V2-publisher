using Entities;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Domain.Commands
{
    public class A1PowerPlanCommand : IRequest<PowerPlanReadModel>
    {
        public HomeConsumptionDaily HomeConsumption { get; set; }
        public PowerMovementDaily? PowerMovements { get; set; }

        public A1PowerPlanCommand(HomeConsumptionDaily homeConsumption, PowerMovementDaily? powerMovements)
        {
            HomeConsumption = homeConsumption;
            PowerMovements = powerMovements;
        }
    }

    public class A1PowerPlanCommandHandler : IRequestHandler<A1PowerPlanCommand, PowerPlanReadModel>
    {
        private decimal SupplyCharge2022 => 107.7685m;
        private decimal GridWattHour2022 => 30.0605m;

        public async Task<PowerPlanReadModel> Handle(A1PowerPlanCommand request, CancellationToken cancellationToken)
        {
            var costModel = new[]
            {
                new PowerModel(
                    a => a.home.Consumption,
                    new ElectricalCharge
                    {
                        From = new TimeSpan(0),
                        To = new TimeSpan(24,0,0),
                        KiloWattRate = GridWattHour2022,
                    })
                {
                    From = new DateTime(2022, 7, 1),
                    To = new DateTime(3000,1,1),
                    SupplyChargePerDay = SupplyCharge2022,
                }
            };
            var costs = GetCents(request.HomeConsumption, request.PowerMovements, costModel);
            await Task.FromResult(0);
            return new PowerPlanReadModel
            {
                Dollars = Math.Round(costs.Sum() / 100, 2)
            };
        }


        internal static IEnumerable<decimal> GetCents(HomeConsumptionDaily home, PowerMovementDaily? power, PowerModel[] models)
        {
            return from model in models
                   where model.From <= home.Date
                   where model.To > home.Date
                   from usage in model.Selector((home, power)).UsageSummary
                   from slot in model.ElectricalCharges
                   where slot.From <= usage.TimeOfDay
                   where slot.To > usage.TimeOfDay
                   select
                    // Supply charge for this 5-minute slot, plus the energy used in the slot.
                    // usage.WattHours is energy for one 5-minute interval, so it is not divided again.
                    model.SupplyChargePer1Minute * 5
                     + slot.WattRate * Math.Max(0, usage.WattHours ?? 0);
        }
    }

    internal class ElectricalCharge
    {
        public decimal KiloWattRate { get; internal set; }
        public decimal WattRate => KiloWattRate * 0.001m;
        public TimeSpan To { get; internal set; }
        public TimeSpan From { get; internal set; }
    }

    internal class PowerModel
    {
        public DateTime From { get; internal set; }
        public DateTime To { get; internal set; }
        public decimal SupplyChargePerDay { get; internal set; }
        public decimal SupplyChargePer1Minute => SupplyChargePerDay / 24 / 60;
        public ElectricalCharge[] ElectricalCharges { get; internal set; }
        public Func<(HomeConsumptionDaily home, PowerMovementDaily? power), DayConsumptionSource> Selector;

        public PowerModel(
            Func<(HomeConsumptionDaily home, PowerMovementDaily? power), DayConsumptionSource> selector,
            params ElectricalCharge[] electricalCharges)
        {
            ElectricalCharges = electricalCharges;
            Selector = selector;
        }
    }

    public class PowerPlanReadModel
    {
        public decimal Dollars { get; internal set; }
    }
}
