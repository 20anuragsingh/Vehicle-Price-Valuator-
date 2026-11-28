import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  Car,
  CheckCircle2,
  Fuel,
  Gauge,
  IndianRupee,
  Info,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { predictVehiclePrice } from "./graft/config";

const CURRENT_YEAR = new Date().getFullYear();

const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric"];
const TRANSMISSIONS = ["Manual", "Automatic"];
const CONDITIONS = ["Good", "Average", "Poor"];

const SAMPLE_VEHICLES = [
  {
    label: "Maruti Swift (2021)",
    brand: "Maruti Suzuki",
    model: "Swift",
    year: "2021",
    kilometersDriven: "32000",
    fuelType: "Petrol",
    transmission: "Manual",
    condition: "Good",
  },
  {
    label: "Hyundai Creta (2020)",
    brand: "Hyundai",
    model: "Creta",
    year: "2020",
    kilometersDriven: "48000",
    fuelType: "Diesel",
    transmission: "Automatic",
    condition: "Good",
  },
  {
    label: "Tata Nexon EV (2023)",
    brand: "Tata",
    model: "Nexon",
    year: "2023",
    kilometersDriven: "18000",
    fuelType: "Electric",
    transmission: "Automatic",
    condition: "Good",
  },
];

const INITIAL_FORM = {
  brand: "Maruti Suzuki",
  model: "Swift",
  year: "2021",
  kilometersDriven: "32000",
  fuelType: "Petrol",
  transmission: "Manual",
  condition: "Good",
};

function formatInr(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function applySample(sample) {
    setForm({
      brand: sample.brand,
      model: sample.model,
      year: sample.year,
      kilometersDriven: sample.kilometersDriven,
      fuelType: sample.fuelType,
      transmission: sample.transmission,
      condition: sample.condition,
    });
    setError("");
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setResult(null);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const brand = form.brand.trim();
    const model = form.model.trim();
    const year = Number(form.year);
    const kilometersDriven = Number(form.kilometersDriven);

    if (!brand || !model) {
      setError("Please enter both the vehicle brand and model.");
      return;
    }

    if (!Number.isInteger(year) || year < 1990 || year > CURRENT_YEAR + 1) {
      setError(`Please enter a valid manufacturing year between 1990 and ${CURRENT_YEAR + 1}.`);
      return;
    }

    if (!Number.isFinite(kilometersDriven) || kilometersDriven < 0) {
      setError("Please enter valid kilometers driven (0 or more).");
      return;
    }

    setLoading(true);
    try {
      // Invoke backend function directly through the Graftcode-generated client
      const estimatedPrice = await predictVehiclePrice(
        brand,
        model,
        year,
        kilometersDriven,
        form.fuelType,
        form.transmission,
        form.condition
      );

      setResult({
        estimatedPrice,
        snapshot: {
          brand,
          model,
          year,
          kilometersDriven,
          fuelType: form.fuelType,
          transmission: form.transmission,
          condition: form.condition,
        },
      });
    } catch (err) {
      setError(
        err?.message ||
          "Could not reach the Graftcode backend gateway. Please ensure the backend service is running."
      );
    } finally {
      setLoading(false);
    }
  }

  const lowEstimate = result ? Math.round((result.estimatedPrice * 0.94) / 1000) * 1000 : 0;
  const highEstimate = result ? Math.round((result.estimatedPrice * 1.06) / 1000) * 1000 : 0;

  return (
    <div className="page-shell">
      <header className="app-header">
        <div className="container header-inner">
          <div className="brand-group">
            <div className="brand-icon" aria-hidden="true">
              <Car size={22} />
            </div>
            <div>
              <h1 className="brand-title">Vehicle Price Valuator</h1>
              <p className="brand-subtitle">
                Instant resale price estimation powered by Graftcode
              </p>
            </div>
          </div>

          <span className="demo-pill">
            <Sparkles size={14} />
            Demo Valuation Prototype
          </span>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="valuator-grid">
            {/* Input Form Card */}
            <section className="card" aria-labelledby="vehicle-form-heading">
              <div className="card-header">
                <div>
                  <div className="card-title-row">
                    <Settings2 size={18} className="card-title-icon" />
                    <h2 id="vehicle-form-heading" className="card-title">
                      Vehicle Details
                    </h2>
                  </div>
                  <p className="card-description">
                    Enter your vehicle specifications to estimate its resale value in INR.
                  </p>
                </div>
              </div>

              <div className="preset-bar">
                <span className="preset-label">Quick fill:</span>
                {SAMPLE_VEHICLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    className="preset-chip"
                    onClick={() => applySample(sample)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <form className="form-stack" onSubmit={handleSubmit}>
                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label" htmlFor="brand">
                      <Car size={15} className="field-label-icon" />
                      Vehicle Brand
                    </label>
                    <input
                      id="brand"
                      type="text"
                      className="text-input"
                      placeholder="e.g., Maruti Suzuki, Hyundai"
                      value={form.brand}
                      onChange={(e) => updateField("brand", e.target.value)}
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="model">
                      <Car size={15} className="field-label-icon" />
                      Vehicle Model
                    </label>
                    <input
                      id="model"
                      type="text"
                      className="text-input"
                      placeholder="e.g., Swift, Creta, Nexon"
                      value={form.model}
                      onChange={(e) => updateField("model", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label" htmlFor="year">
                      <Calendar size={15} className="field-label-icon" />
                      Manufacturing Year
                    </label>
                    <input
                      id="year"
                      type="number"
                      className="text-input"
                      min={1990}
                      max={CURRENT_YEAR + 1}
                      value={form.year}
                      onChange={(e) => updateField("year", e.target.value)}
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="kilometersDriven">
                      <Gauge size={15} className="field-label-icon" />
                      Kilometers Driven
                    </label>
                    <input
                      id="kilometersDriven"
                      type="number"
                      className="text-input"
                      min={0}
                      max={1000000}
                      step={500}
                      placeholder="e.g., 35000"
                      value={form.kilometersDriven}
                      onChange={(e) => updateField("kilometersDriven", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="field-group">
                  <span className="field-label">
                    <Fuel size={15} className="field-label-icon" />
                    Fuel Type
                  </span>
                  <div className="option-grid option-grid-4" role="group" aria-label="Fuel Type">
                    {FUEL_TYPES.map((fuel) => (
                      <button
                        key={fuel}
                        type="button"
                        className={`option-btn ${form.fuelType === fuel ? "active" : ""}`}
                        onClick={() => updateField("fuelType", fuel)}
                        aria-pressed={form.fuelType === fuel}
                      >
                        {fuel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group">
                  <span className="field-label">
                    <Settings2 size={15} className="field-label-icon" />
                    Transmission
                  </span>
                  <div className="option-grid option-grid-2" role="group" aria-label="Transmission">
                    {TRANSMISSIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`option-btn ${form.transmission === item ? "active" : ""}`}
                        onClick={() => updateField("transmission", item)}
                        aria-pressed={form.transmission === item}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group">
                  <span className="field-label">
                    <ShieldCheck size={15} className="field-label-icon" />
                    Vehicle Condition
                  </span>
                  <div className="option-grid option-grid-3" role="group" aria-label="Vehicle Condition">
                    {CONDITIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`option-btn ${form.condition === item ? "active" : ""}`}
                        onClick={() => updateField("condition", item)}
                        aria-pressed={form.condition === item}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="error-banner" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="form-actions">
                  <button type="submit" className="btn-primary" disabled={loading}>
                    <IndianRupee size={18} />
                    {loading ? "Calculating Estimate..." : "Estimate Resale Price"}
                  </button>
                  <button type="button" className="btn-secondary" onClick={handleReset}>
                    <RotateCcw size={16} />
                    Reset
                  </button>
                </div>
              </form>
            </section>

            {/* Prediction Result Card */}
            <section className="card result-card" aria-labelledby="prediction-result-heading">
              <div className="card-header">
                <div>
                  <div className="card-title-row">
                    <IndianRupee size={18} className="card-title-icon" />
                    <h2 id="prediction-result-heading" className="card-title">
                      Estimated Resale Price
                    </h2>
                  </div>
                  <p className="card-description">
                    Demo valuation calculated by the Node.js backend via Graftcode.
                  </p>
                </div>
              </div>

              {!result ? (
                <div className="result-empty">
                  <div className="result-empty-icon" aria-hidden="true">
                    <IndianRupee size={24} />
                  </div>
                  <h3>Ready to Value Your Vehicle</h3>
                  <p>
                    Fill in your vehicle details on the left and click{" "}
                    <strong>Estimate Resale Price</strong> to view the predicted INR value.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="price-showcase">
                    <span className="price-badge">
                      <CheckCircle2 size={13} />
                      Demo Estimate (Not Market Price)
                    </span>
                    <p className="price-value" data-testid="estimated-price">
                      {formatInr(result.estimatedPrice)}
                    </p>
                    <p className="price-range">
                      Indicative demo range: {formatInr(lowEstimate)} – {formatInr(highEstimate)}
                    </p>
                  </div>

                  <div className="summary-list">
                    <div className="summary-item">
                      <span className="summary-label">Vehicle</span>
                      <span className="summary-value">
                        {result.snapshot.brand} {result.snapshot.model}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Manufacturing Year</span>
                      <span className="summary-value">{result.snapshot.year}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Kilometers Driven</span>
                      <span className="summary-value">
                        {result.snapshot.kilometersDriven.toLocaleString("en-IN")} km
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Fuel & Transmission</span>
                      <span className="summary-value">
                        {result.snapshot.fuelType} · {result.snapshot.transmission}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Condition</span>
                      <span className="summary-value">{result.snapshot.condition}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Currency</span>
                      <span className="summary-value">INR (₹)</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="disclaimer-box" style={{ marginTop: result ? "0" : "1rem" }}>
                <Info size={16} className="disclaimer-icon" />
                <span>
                  <strong>Demo Notice:</strong> Estimates are generated using a simplified demo
                  depreciation formula for prototype purposes only and do not represent actual
                  market prices or certified appraisals.
                </span>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          Vehicle Price Valuator · React.js + Node.js integrated directly with Graftcode
        </div>
      </footer>
    </div>
  );
}
