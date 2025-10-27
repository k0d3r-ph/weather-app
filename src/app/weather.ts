import { Injectable } from '@angular/core';
import { environment } from './api-config';
import { HttpClient } from '@angular/common/http';
import { WeatherResponse, ForecastResponse } from './weather-interfaces';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Weather {
  private readonly apiKey = environment.apiKey;

  constructor(private http: HttpClient) {}

  public buscarClimaPorCoords(lat: number, lon: number): Observable<WeatherResponse> {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=pt_br`;
    return this.http.get<WeatherResponse>(apiUrl);
  }

  public buscarPrevisaoPorCoords(lat: number, lon: number): Observable<ForecastResponse> {
    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=pt_br`;
    return this.http.get<ForecastResponse>(apiUrl);
  }

  public buscarClima(cidade: string) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${this.apiKey}&units=metric&lang=pt_br`;
    return this.http.get<WeatherResponse>(apiUrl);
  }

  public buscarPrevisao(cidade: string) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${cidade}&appid=${this.apiKey}&units=metric&lang=pt_br`;
    return this.http.get<ForecastResponse>(apiUrl);
  }
}
