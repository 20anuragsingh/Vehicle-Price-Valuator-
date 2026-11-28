// Demo baseline prices (in INR) for popular vehicle brands & models.
// These are illustrative reference numbers for the demo estimation algorithm.
const BRAND_BASE_PRICES = {
  "maruti": 750000,
  "maruti suzuki": 750000,
  "suzuki": 750000,
  "hyundai": 950000,
  "tata": 900000,
  "mahindra": 1350000,
  "honda": 1050000,
  "toyota": 1650000,
  "kia": 1250000,
  "volkswagen": 1200000,
  "skoda": 1300000,
  "mg": 1450000,
  "renault": 750000,
  "nissan": 850000,
  "ford": 1000000,
  "byd": 2600000,
  "bmw": 4800000,
  "mercedes": 5200000,
  "mercedes-benz": 5200000,
  "audi": 4700000,
  "volvo": 4900000,
  "jeep": 2200000
};

const MODEL_PRICE_OVERRIDES = {
  "alto": 450000,
  "wagonr": 620000,
  "wagon r": 620000,
  "swift": 750000,
  "baleno": 820000,
  "dzire": 800000,
  "brezza": 1050000,
  "ertiga": 1150000,
  "grand vitara": 1450000,
  "i10": 680000,
  "grand i10": 720000,
  "i20": 900000,
  "venue": 1050000,
  "creta": 1450000,
  "verna": 1350000,
  "tiago": 650000,
  "punch": 800000,
  "altroz": 850000,
  "nexon": 1100000,
  "harrier": 1850000,
  "safari": 2050000,
  "bolero": 1050000,
  "thar": 1500000,
  "scorpio": 1650000,
  "xuv300": 1050000,
  "xuv3xo": 1050000,
  "xuv700": 1950000,
  "amaze": 850000,
  "city": 1350000,
  "elevate": 1400000,
  "glanza": 820000,
  "hyryder": 1450000,
  "innova": 2300000,
  "innova crysta": 2400000,
  "innova hycross": 2600000,
  "fortuner": 3800000,
  "sonet": 1050000,
  "seltos": 1450000,
  "carens": 1350000,
  "polo": 850000,
  "virtus": 1400000,
  "taigun": 1450000,
  "slavia": 1400000,
  "kushaq": 1450000,
  "hector": 1750000,
  "zs ev": 2200000,
  "comet": 800000
};

const FUEL_MULTIPLIERS = {
  petrol: 1.0,
  diesel: 1.06,
  cng: 0.96,
  electric: 0.92
};

const TRANSMISSION_MULTIPLIERS = {
  manual: 1.0,
  automatic: 1.08
};

const CONDITION_MULTIPLIERS = {
  good: 1.05,
  average: 0.9,
  poor: 0.72
};

function resolveBasePrice(brand, model) {
  const normalizedModel = String(model || "").trim().toLowerCase();
  const normalizedBrand = String(brand || "").trim().toLowerCase();

  for (const [key, price] of Object.entries(MODEL_PRICE_OVERRIDES)) {
    if (normalizedModel === key || normalizedModel.includes(key)) {
      return price;
    }
  }

  for (const [key, price] of Object.entries(BRAND_BASE_PRICES)) {
    if (normalizedBrand === key || normalizedBrand.includes(key)) {
      return price;
    }
  }

  return 900000;
}

function computeAgeFactor(ageYears) {
  if (ageYears <= 0) return 0.9;
  let factor = 0.88;
  for (let y = 1; y < ageYears; y += 1) {
    const yearlyDrop = y < 3 ? 0.09 : y < 7 ? 0.075 : 0.06;
    factor *= 1 - yearlyDrop;
  }
  return Math.max(0.18, factor);
}

function computeMileageFactor(kilometersDriven, ageYears) {
  const safeAge = Math.max(1, ageYears);
  const kmPerYear = kilometersDriven / safeAge;

  let factor = 1.0;
  if (kilometersDriven <= 15000) {
    factor += 0.04;
  } else if (kilometersDriven <= 40000) {
    factor += 0.01;
  } else if (kilometersDriven <= 80000) {
    factor -= ((kilometersDriven - 40000) / 40000) * 0.1;
  } else {
    factor -= 0.1 + Math.min(0.18, ((kilometersDriven - 80000) / 100000) * 0.18);
  }

  if (kmPerYear > 22000) {
    factor -= 0.04;
  }

  return Math.max(0.68, Math.min(1.06, factor));
}

// @param {string} brand
// @param {string} model
// @param {number} year
// @param {number} kilometersDriven
// @param {string} fuelType
// @param {string} transmission
// @param {string} condition
// @returns {number}
function predictVehiclePrice(brand, model, year, kilometersDriven, fuelType, transmission, condition) {
  const cleanBrand = String(brand || "").trim();
  const cleanModel = String(model || "").trim();

  if (!cleanBrand) {
    throw new Error("Please enter a vehicle brand.");
  }
  if (!cleanModel) {
    throw new Error("Please enter a vehicle model.");
  }

  const parsedYear = Number(year);
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(parsedYear) || parsedYear < 1990 || parsedYear > currentYear + 1) {
    throw new Error(`Manufacturing year must be between 1990 and ${currentYear + 1}.`);
  }

  const parsedKm = Number(kilometersDriven);
  if (!Number.isFinite(parsedKm) || parsedKm < 0 || parsedKm > 1000000) {
    throw new Error("Kilometers driven must be between 0 and 1,000,000.");
  }

  const fuelKey = String(fuelType || "").trim().toLowerCase();
  const fuelFactor = FUEL_MULTIPLIERS[fuelKey];
  if (!fuelFactor) {
    throw new Error("Fuel type must be Petrol, Diesel, CNG, or Electric.");
  }

  const transmissionKey = String(transmission || "").trim().toLowerCase();
  const transmissionFactor = TRANSMISSION_MULTIPLIERS[transmissionKey];
  if (!transmissionFactor) {
    throw new Error("Transmission must be Manual or Automatic.");
  }

  const conditionKey = String(condition || "").trim().toLowerCase();
  const conditionFactor = CONDITION_MULTIPLIERS[conditionKey];
  if (!conditionFactor) {
    throw new Error("Vehicle condition must be Good, Average, or Poor.");
  }

  const basePrice = resolveBasePrice(cleanBrand, cleanModel);
  const ageYears = Math.max(0, currentYear - parsedYear);
  const ageFactor = computeAgeFactor(ageYears);
  const mileageFactor = computeMileageFactor(parsedKm, ageYears);

  const rawPrice =
    basePrice *
    ageFactor *
    mileageFactor *
    fuelFactor *
    transmissionFactor *
    conditionFactor;

  // Round to nearest 1,000 INR with a sensible minimum scrap/floor value
  const roundedPrice = Math.max(45000, Math.round(rawPrice / 1000) * 1000);
  return roundedPrice;
}

class VehicleValuatorService {
  // @param {string} brand
  // @param {string} model
  // @param {number} year
  // @param {number} kilometersDriven
  // @param {string} fuelType
  // @param {string} transmission
  // @param {string} condition
  // @returns {number}
  static predictVehiclePrice(brand, model, year, kilometersDriven, fuelType, transmission, condition) {
    return predictVehiclePrice(
      brand,
      model,
      year,
      kilometersDriven,
      fuelType,
      transmission,
      condition
    );
  }
}

module.exports = {
  VehicleValuatorService,
  predictVehiclePrice
};
