import asyncio
import time
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np
import pandas as pd
from fastapi import FastAPI, Request
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = Path(__file__).parent


class SimClock:
    def __init__(self, start_time: datetime, speed: float = 60.0):
        self.start_time = start_time
        self.real_start = time.monotonic()
        self.speed = speed

    def now(self) -> datetime:
        elapsed_time = time.monotonic() - self.real_start
        elapsed_sim = elapsed_time * self.speed
        return self.start_time + timedelta(seconds=elapsed_sim)


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Transformr:
    def __init__(self, Rated_power, Voltage_ratio, No_Loss_load, Load_Loss_at_Rated_Load):
        self.S_n = Rated_power
        self.Voltage_ratio = Voltage_ratio
        self.P_o = No_Loss_load
        self.P_k = Load_Loss_at_Rated_Load
        self.x = 0.8      # Oil exponent
        self.y = 1.6       # Winding exponent
        self.H = 1.3       # Hotspot factor
        self.tau_o = 180.0  # Thermal time constant of oil
        self.tau_w = 6.0    # Thermal time constant of winding

    def show(self):
        print(f"Rated Power ={self.S_n} , Voltage Ratio = {self.Voltage_ratio} , "
              f"No-Load Loss = {self.P_o} , Load Loss Rated Load = {self.P_k} ;) ")

    def p_total(self, data):
        p_values = []
        for i in range(len(data)):
            p_total = self.P_o + (self.P_k * (data.loc[i, 'Load_Factor'] ** 2))
            p_values.append(p_total)
        return p_values

    def top_oil(self, data, top_oils_values, TOP_OIL_TEMP_RAISE=55.0):
        for i in range(len(data)):
            top_oil_val = data.loc[i, 'Ambient_Temp'] + (
                TOP_OIL_TEMP_RAISE * (data.loc[i, 'P_values'] / (self.P_o + self.P_k)) ** self.x
            )
            top_oils_values.append(top_oil_val)
        return top_oils_values

    def hot_spot(self, data, HOT_SPOT_TEMP_RISE=26.0):
        for i in range(len(data)):
            data.loc[i, 'Hot_Spots'] = HOT_SPOT_TEMP_RISE * (data.loc[i, 'Load_Factor'] ** self.y)

    def top_oils_actual(self, data):
        for i in range(1, len(data)):
            data.loc[i, 'Top_Oils_actual'] = data.loc[i - 1, 'Top_Oils_actual'] + (
                (data.loc[i, 'Top_Oils'] - data.loc[i - 1, 'Top_Oils_actual']) / self.tau_o
            ) * 60.0

    def hot_spots_actual(self, data, HOT_SPOT_TEMP_RISE=26.0):
        for i in range(1, len(data)):
            target = data.loc[i, 'Hot_Spots']
            prev_val = data.loc[i - 1, 'Hot_Spots_actual_calc']
            data.loc[i, 'Hot_Spots_actual_calc'] = target + (prev_val - target) * np.exp(-60.0 / self.tau_w)
            data.loc[i, 'Hot_Spots_actual'] = data.loc[i, 'Top_Oils_actual'] + data.loc[i, 'Hot_Spots_actual_calc']


A_unit = Transformr(50.0, "110/11", 35.0, 180)

TOP_OIL_TEMP_RAISE = 55.0
HOT_SPOT_TEMP_RISE = 26.0

# --- load data (must already have a real "timestamp" column — run make_data.py first) ---
df = pd.read_csv(BASE_DIR / "data_multiday.csv", parse_dates=["timestamp"])
df = df.sort_values("timestamp").reset_index(drop=True)

# --- run the full thermal model once, up front ---
df["P_values"] = A_unit.p_total(df)
df["Top_Oils"] = A_unit.top_oil(df, [])
df["Top_Oils_actual"] = df["Top_Oils"]
A_unit.top_oils_actual(df)
A_unit.hot_spot(df)
df["Hot_Spots_actual_calc"] = df["Hot_Spots"]
df["Hot_Spots_actual"] = df["Hot_Spots"]
A_unit.hot_spots_actual(df)

# --- sim clock reads from the COMPUTED dataframe ---
clock = SimClock(start_time=df["timestamp"].iloc[0], speed=3600)  # 1 real sec = 1 sim hour
last_served_index = -1


def get_next_row():
    global last_served_index
    sim_now = clock.now()
    available = df[df["timestamp"] <= sim_now]
    if len(available) == 0 or len(available) - 1 == last_served_index:
        return None
    last_served_index = len(available) - 1
    row = available.iloc[-1]
    return {
        "timestamp": row["timestamp"].isoformat(),
        "top_oil_temp": round(float(row["Top_Oils_actual"])),
        "hot_spot_temp": round(float(row["Hot_Spots_actual"])),
        "load_factor": float(row["Load_Factor"]),
    }

# ... (rest of your imports, classes, and setup remain exactly the same) ...

history = []
latest_result = None
MAX_HISTORY_LENGTH = 24  # Change this to whatever fits your frontend chart best

async def simulation_loop():
    global latest_result, history
    while True:
        row = get_next_row()
        if row is not None:
            latest_result = row
            history.append(row)
            
            # Keep only the latest N points so memory doesn't grow indefinitely
            if len(history) > MAX_HISTORY_LENGTH:
                history = history[-MAX_HISTORY_LENGTH:]
                
        await asyncio.sleep(1)


# Register the background task on startup so it actually runs
@app.on_event("startup")
async def startup():
    asyncio.create_task(simulation_loop())


@app.get("/latest")
def get_latest():
    return latest_result


@app.get("/history")
def get_history():
    return history