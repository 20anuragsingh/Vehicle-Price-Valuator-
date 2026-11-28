import { GraftConfig, predictVehiclePrice } from "@graft/npm-vehicle-price-valuator-backend";

GraftConfig.host = process.env.GRAFT_HOST ?? "ws://localhost:8080/ws";

const cases = [
  ["Maruti Suzuki", "Swift", 2021, 32000, "Petrol", "Manual", "Good"],
  ["Hyundai", "Creta", 2020, 48000, "Diesel", "Automatic", "Average"],
  ["Tata", "Nexon", 2023, 18000, "Electric", "Automatic", "Good"],
  ["Maruti Suzuki", "Wagon R", 2019, 65000, "CNG", "Manual", "Poor"],
];

for (const args of cases) {
  const price = await predictVehiclePrice(...args);
  console.log(`${args[0]} ${args[1]} (${args[2]}, ${args[4]}, ${args[5]}, ${args[6]}): INR ${price}`);
}

process.exit(0);
