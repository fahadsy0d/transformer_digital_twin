# Transformer Digital Twin

A real-time thermal digital twin for a power transformer, built around the **IEC 60076-7** loading guide. The backend replays historical (or synthetic) load and ambient temperature data through a top-oil / hot-spot thermal model and streams live-feeling results to a React dashboard.

![alt text](dashboard_1.png)
![alt text](dashboard_2.png)

## What this is

Instead of just plotting raw sensor data, this project models how a transformer's **top-oil temperature** and **winding hot-spot temperature** actually rise and fall over time in response to load and ambient conditions — the same physics used in real transformer monitoring systems. A `SimClock` replays a multi-day CSV of timestamped load/ambient data at accelerated speed (1 real second = 1 simulated hour by default), so the frontend feels like it's watching a live asset even though it's driven by historical data.

## Architecture

```
backend/
  transformer.py        # FastAPI app: thermal model + SimClock + polling endpoints
  data_multiday.csv      # timestamped Ambient_Temp / Load_Factor input series
  requirement.txt        # backend dependencies

my-frontend-app/
  src/App.tsx             # polls /history, renders latest reading + chart
  src/components/Cards.tsx   # metric readout cards (top-oil, hot-spot, load factor)
  src/components/Graphs.tsx  # Recharts line chart of the streamed history
```

**Flow:** CSV data → thermal model computed once at startup → `SimClock` determines which rows are "available" based on elapsed sim-time → a background `asyncio` loop appends new readings to an in-memory `history` buffer once per second → the frontend polls `/history` every second and renders it.

## Thermal model

The core `Transformr` class implements the IEC 60076-7 exponential-response model:

1. **Total losses** — no-load loss + load loss scaled by `Load_Factor²`
2. **Steady-state top-oil temperature** — ambient + oil temperature rise scaled by `(losses / rated losses)^x`
3. **Actual top-oil temperature** — exponential approach to the steady-state target using the oil thermal time constant `τ_o`
4. **Steady-state hot-spot temperature rise** — scaled by `Load_Factor^y`
5. **Actual hot-spot temperature** — exponential approach using the winding thermal time constant `τ_w`, added on top of the actual top-oil temperature

| Parameter                  | Symbol | Default |
| -------------------------- | ------ | ------- |
| Oil exponent               | `x`    | 0.8     |
| Winding exponent           | `y`    | 1.6     |
| Hot-spot factor            | `H`    | 1.3     |
| Oil time constant          | `τ_o`  | 180 min |
| Winding time constant      | `τ_w`  | 6 min   |
| Top-oil temp rise (rated)  | —      | 55 °C   |
| Hot-spot temp rise (rated) | —      | 26 °C   |

## API

| Endpoint       | Description                                                                         |
| -------------- | ----------------------------------------------------------------------------------- |
| `GET /latest`  | Most recent simulated reading (timestamp, top-oil temp, hot-spot temp, load factor) |
| `GET /history` | Rolling buffer of the last 24 readings, used to drive the frontend chart            |

## Getting started

### Backend

```bash
cd backend
pip install -r requirement.txt
uvicorn transformer:app --reload
```

The API serves on `http://localhost:8000`. Data is read from `data_multiday.csv` (must have `timestamp`, `Ambient_Temp`, `Load_Factor` columns) and the full thermal simulation is computed once at startup.

### Frontend

```bash
cd my-frontend-app
npm install
npm run dev
```

The dashboard serves on `http://localhost:5173` and polls the backend every second.

## Tech stack

- **Backend:** Python, FastAPI, pandas, NumPy, asyncio
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Recharts

## Roadmap / known gaps

- [ ] Swap the polling loop for WebSockets to reduce request overhead
- [ ] Pull real ambient temperature data (e.g. Open-Meteo ERA5) instead of synthetic profiles
- [ ] Add alert thresholds / status indicators on the dashboard cards
- [ ] Persist history beyond the in-memory rolling buffer
- [ ] Clean up duplicate/legacy `transformer_copy.py`

## Notes

This project doubles as a portfolio piece for energy-sector digital twin roles (grid/utility monitoring, condition-based maintenance), demonstrating the combination of domain-specific thermal modeling with a full-stack real-time data pipeline.
