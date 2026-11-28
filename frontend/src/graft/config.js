import { GraftConfig, predictVehiclePrice } from "@graft/npm-vehicle-price-valuator-backend";

// Point the Graftcode client to the running Graftcode Gateway WebSocket endpoint.
GraftConfig.host = import.meta.env.VITE_GRAFT_HOST ?? "ws://localhost:8080/ws";

export { GraftConfig, predictVehiclePrice };
