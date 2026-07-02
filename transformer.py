import pandas as pd
import matplotlib.pyplot as plt
import numpy as np


class Transformr():  
    def __init__(self,Rated_power, Voltage_ratio , No_Loss_load , Load_Loss_at_Rated_Load):
        self.S_n = Rated_power
        self.Voltage_ratio = Voltage_ratio
        self.P_o = No_Loss_load
        self.P_k = Load_Loss_at_Rated_Load
        self.x = 0.8 	#Oil exponent
        self.y = 1.6		#Winding exponent
        self.H = 1.3		#Hotspot factor
        self.tau_o = 180.0		#Thermal time constant of oil
        self.tau_w = 6.0		#Thermal time constant of winding
        
    def show(self):
        print(f"Rated Power ={self.S_n} , Voltage Ratio = {self.Voltage_ratio} , No-Load Loss = {self.P_o} , Load Loss Rated Load = {self.P_k} ;) ")
        
    def p_total(self , data):
        p_values = []
        for i in range(len(data)):
            p_total = self.P_o + (self.P_k * (data.loc[ i , 'Load_Factor'] ** 2) )
            p_values.append(p_total)
        return p_values
    
    def top_oil(self , data , top_oils_values ,TOP_OIL_TEMP_RAISE = 55.0 ):
        for i in range(len(data)):
            top_oil_val = data.loc [ i , 'Ambient_Temp'] + (TOP_OIL_TEMP_RAISE * (data.loc[ i , 'P_values'] / (self.P_o + self.P_k))**self.x)
            top_oils_values.append(top_oil_val)
        return top_oils_values
    
    def hot_spot(self , data , HOT_SPOT_TEMP_RISE = 78.0):
        for i in range(len(data)):
            data.loc[i,'Hot_Spots'] = HOT_SPOT_TEMP_RISE * (data.loc[ i , 'Load_Factor'] ** self.y )
    
    def top_oils_actual(self , data):
        for i in range(1,len(data)):
            
            data.loc[ i , 'Top_Oils_actual'] = data.loc[ i - 1 , 'Top_Oils_actual'] + ((data.loc[i,'Top_Oils'] - data.loc[ i - 1 , 'Top_Oils_actual'])/ self.tau_o) *  60.0
    def hot_spots_actual(self , data , HOT_SPOT_TEMP_RISE = 78.0):
        
        for i in range(1 , len(data)):
               target = data.loc[i, 'Hot_Spots']
               prev_val = data.loc[i - 1, 'Hot_Spots_actual_calc']
               data.loc[i, 'Hot_Spots_actual_calc'] = target + (prev_val - target) * np.exp(-60.0 / self.tau_w)
               data.loc[i,'Hot_Spots_actual'] = data.loc[i,'Top_Oils_actual'] + data.loc[ i , 'Hot_Spots_actual_calc']
            
		     

A_unit = Transformr(50.0 , "110/11" , 35.0 , 180)

TOP_OIL_TEMP_RAISE = 55.0
HOT_SPOT_TEMP_RISE = 78.0


df = pd.read_csv("data.csv")
    
p_values = A_unit.p_total(df)
df["P_values"] = p_values


top_oils = A_unit.top_oil(df , [])
df["Top_Oils"] = top_oils
df["Top_Oils_actual"] = top_oils
A_unit.top_oils_actual(df)

A_unit.hot_spot(df)
df["Hot_Spots_actual_calc"] = df.Hot_Spots
df["Hot_Spots_actual"] = df.Hot_Spots
A_unit.hot_spots_actual(df)

print(df)


plt.figure(figsize=(10, 5))
plt.plot(df.Hour, df.Ambient_Temp, label="Ambient Temp (°C)", linestyle="--", color="orange")
plt.plot(df.Hour, df.Top_Oils_actual, label="Digital Twin Top Oil Temp (°C) (actual)", linewidth=2, color="red")
plt.plot(df.Hour, df.Top_Oils, label="Digital Twin Top Oil Temp (°C) (predicted/old)", linewidth=2, color="red", linestyle="--")
plt.plot(df.Hour , df.Hot_Spots , label= "Digital Twin Hot Spots" ,color = "green" )
plt.xlabel("Hour of the Day")
plt.ylabel("Temperature (°C)")
plt.title("Transformer Digital Twin: Thermal Performance Over 24 Hours")
plt.legend()
plt.grid(True)
plt.show()