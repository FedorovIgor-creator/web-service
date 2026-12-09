"""Геолокационные утилиты."""
import numpy as np

EARTH_RADIUS_KM = 6371.0088


def haversine_km(lat1, lng1, lat2, lng2):
    """Расстояние по дуге большого круга (км). Принимает числа или numpy-массивы."""
    lat1, lng1, lat2, lng2 = map(np.radians, (lat1, lng1, lat2, lng2))
    a = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lng2 - lng1) / 2) ** 2
    return 2 * EARTH_RADIUS_KM * np.arcsin(np.sqrt(a))


def parse_location(value):
    """'55.75,37.61' -> (55.75, 37.61)  (формат поля Company.location)."""
    lat, lng = (float(x) for x in value.split(','))
    return lat, lng


def proximity_score(distance_km, scale_km=5.0):
    """Близость в [0, 1]: 1 при нулевом расстоянии, экспоненциальное затухание."""
    return np.exp(-np.asarray(distance_km, dtype=float) / scale_km)
