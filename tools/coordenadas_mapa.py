#!/usr/bin/env python3
"""Calcula la posicion (x,y) de un pais en el mapa de la portada (lienzo 2000x667).
Uso: python3 tools/coordenadas_mapa.py LATITUD LONGITUD
Ejemplo: python3 tools/coordenadas_mapa.py 4.6 -74.1   -> 584 382
Para islas del Pacifico al este de la linea de cambio de fecha (Samoa, Tonga...) se ajusta solo."""
import sys, math
L=[(18.5,-34.4,1000,540),(51.3,11.8,1170,328),(-5.6,36,905,245),(-17.5,14.7,848,320),(-35.2,-5.8,780,402),
(-67.3,-55.9,640,632),(-165,65.5,240,125),(-44,60,735,148),(156.7,51,1640,182),(147,-43.5,1585,592),
(113.5,-22,1430,492),(153,-27.5,1632,505),(167,-46,1705,605),(77.5,8,1280,360),(-157,20,268,318),
(-87,21,520,318),(-80,9,560,352),(-81,-5,565,405),(-71,12,600,345),(10,57,980,148),(30,31,1075,250),(43,12.5,1140,330),(120,23,1500,300),(178,-17.7,1812,450),(188,-13.8,1921,438),(175,-39,1765,545)]
def feats(lon,lat): return [1,lon,lat,lon*lat,lon*lon,lat*lat]
def solve(A,b):
    n=len(A[0]); M=[[sum(A[k][i]*A[k][j] for k in range(len(A))) for j in range(n)]+[sum(A[k][i]*b[k] for k in range(len(A)))] for i in range(n)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(M[r][i])); M[i],M[p]=M[p],M[i]
        for r in range(n):
            if r!=i:
                f=M[r][i]/M[i][i]; M[r]=[a-f*c for a,c in zip(M[r],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
F=[feats(a,b) for a,b,_,_ in L]
cx=solve(F,[r[2] for r in L]); cy=solve(F,[r[3] for r in L])
def proj(lat,lon):
    if lon<-165 and lat<0: lon+=360
    f=feats(lon,lat); x=sum(a*b for a,b in zip(f,cx)); y=sum(a*b for a,b in zip(f,cy))
    rx=[r[2]-sum(a*b for a,b in zip(feats(r[0],r[1]),cx)) for r in L]
    ry=[r[3]-sum(a*b for a,b in zip(feats(r[0],r[1]),cy)) for r in L]
    d=[math.hypot(r[0]-lon,r[1]-lat)+1e-6 for r in L]; w=[1/v**2 for v in d]; s=sum(w)
    k=math.exp(-min(d)/25)
    x+=k*sum(a*b for a,b in zip(w,rx))/s; y+=k*sum(a*b for a,b in zip(w,ry))/s
    return round(x),round(y)
if __name__=="__main__":
    x,y=proj(float(sys.argv[1]),float(sys.argv[2])); print(x,y)
